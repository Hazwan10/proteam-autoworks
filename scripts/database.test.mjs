// Tests the booking and access rules in src/lib/database.ts against the Firebase emulator.
// Run with: npm test (needs Java 21 or newer)
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import * as database from "../src/lib/database.ts";
import { db } from "../src/lib/firebase.ts";
import { addDays, isWeekend, todayInMalaysia } from "../src/lib/format.ts";
import { clear, seed } from "./seed.mjs";

const staff = { id: "tester", full_name: "Tester" };
const year = todayInMalaysia().slice(0, 4);
let service, openDate;
let plates = 0;
const book = (changes = {}) => database.createBooking({
  service: service.id, slot: 8, date: openDate, name: "Test Customer", phone: "0120000000", email: "",
  plate: `TST ${++plates}`, model: "Perodua Myvi", ...changes,
});
const left = async (slot) => (await database.getAvailability(openDate)).slots.find((item) => item.id === slot).remaining;

before(async () => {
  await clear(db());
  await seed(db());
  [service] = await database.listCatalogue();
  openDate = addDays(todayInMalaysia(), 7);
  while ((await database.getAvailability(openDate)).problem) openDate = addDays(openDate, 1);
});

test("seed data has 8 services and sample bookings at every status", async () => {
  assert.equal((await database.listCatalogue()).length, 8);
  const { counts } = await database.listBookings(staff);
  assert.ok(Object.values(counts).every((count) => count > 0), JSON.stringify(counts));
});

test("a booking gets the next reference ID and takes a place", async () => {
  const start = await left(8);
  assert.equal((await book()).reference_id, `PT-${year}-009`);
  assert.equal(await left(8), start - 1);
});

test("a full slot refuses another booking, and a failed booking uses no reference number", async () => {
  await book();
  await assert.rejects(book(), /SLOT_FULL/);
  assert.match((await book({ slot: 7 })).reference_id, /-011$/);
});

test("requests sent together never exceed capacity or repeat a reference ID", async () => {
  const results = await Promise.allSettled(Array.from({ length: 6 }, () => book({ slot: 6 })));
  const saved = results.filter((result) => result.status === "fulfilled").map((result) => result.value.reference_id);
  assert.equal(saved.length, 2, results.map((result) => result.reason?.message).join(", "));
  assert.equal(new Set(saved).size, 2);
  assert.ok(results.filter((result) => result.status === "rejected").every((result) => result.reason.message === "SLOT_FULL"));
  assert.equal(await left(6), 0);
});

test("the same plate cannot take one slot twice", async () => {
  await book({ slot: 5, plate: "dup 1" });
  await assert.rejects(book({ slot: 5, plate: "DUP1" }), /ALREADY_BOOKED/);
});

test("weekends, holidays, past and distant dates are refused", async () => {
  let saturday = addDays(todayInMalaysia(), 1);
  while (new Date(saturday).getUTCDay() !== 6) saturday = addDays(saturday, 1);
  await assert.rejects(book({ date: saturday }), /DATE_WEEKEND/);
  await assert.rejects(book({ date: addDays(openDate, -30) }), /DATE_PAST/);
  await assert.rejects(book({ date: addDays(openDate, 60) }), /DATE_TOO_FAR/);
  await assert.rejects(book({ date: "2026-99-99" }), /DATE_INVALID/);
  let holiday = addDays(openDate, 1);
  while (isWeekend(holiday)) holiday = addDays(holiday, 1);
  await db().doc(`closed_dates/${holiday}`).set({ reason: "Test holiday" });
  await assert.rejects(book({ date: holiday }), /DATE_CLOSED/);
  assert.equal((await database.getAvailability(holiday)).reason, "Test holiday");
});

test("tracking finds a reference or plate in any format and hides contact details", async () => {
  for (const query of [`PT-${year}-001`, `pt${year}001`, "jqk 4821"]) {
    const result = await database.trackBooking(query);
    assert.equal(result.length, 1);
    assert.equal(result[0].status, "Ready for Pickup");
    assert.doesNotMatch(JSON.stringify(result), /Aisyah|0100000001|example\.com|Duty Staff/);
  }
  assert.deepEqual(await database.trackBooking("%"), []);
  assert.deepEqual(await database.trackBooking("ZZZ999"), []);
});

test("staff functions refuse a visitor who is not staff", async () => {
  const id = randomUUID();
  for (const attempt of [
    () => database.listBookings(null), () => database.getBooking(null, id), () => database.updateBooking(null, id, "Pending", "x"),
    () => database.deleteBooking(null, id), () => database.listServices(null), () => database.saveService(null, null, {}),
    () => database.deleteService(null, id),
  ]) await assert.rejects(attempt, /NOT_STAFF/);
  assert.equal(await database.findStaff("no-such-user"), null);
});

test("browsers cannot read or write the database directly", async () => {
  const base = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${process.env.GCLOUD_PROJECT}/databases/(default)/documents`;
  for (const name of ["bookings", "services", "staff_profiles"]) {
    assert.equal((await fetch(`${base}/${name}`)).status, 403);
    assert.equal((await fetch(`${base}/${name}`, { method: "POST", body: '{"fields":{}}' })).status, 403);
  }
});

test("staff updates reach the customer's tracking result", async () => {
  const { bookings: [{ id }] } = await database.listBookings(staff, { search: "jsu 9025" });
  await database.updateBooking(staff, id, "Diagnosing", "Testing the battery.");
  const [tracked] = await database.trackBooking("JSU9025");
  assert.equal(tracked.status, "Diagnosing");
  assert.equal(tracked.updates[0].remark, "Testing the battery.");
  assert.equal((await database.getBooking(staff, id)).updates[0].staff, "Tester");
  await assert.rejects(database.updateBooking(staff, id, "Diagnosing", " "), /NO_CHANGE/);
});

test("bookings can be filtered by name, date and status", async () => {
  assert.equal((await database.listBookings(staff, { search: "kavitha" })).total, 1);
  assert.equal((await database.listBookings(staff, { search: "no such person" })).total, 0);
  const day = await database.listBookings(staff, { date: openDate, status: "Pending" });
  assert.ok(day.total > 0 && day.bookings.every((item) => item.booking_date === openDate && item.status === "Pending"));
});

test("deleting a booking frees its place", async () => {
  assert.equal(await left(8), 0);
  const { bookings } = await database.listBookings(staff, { date: openDate });
  await database.deleteBooking(staff, bookings.find((item) => item.start_time === "16:00").id);
  assert.equal(await left(8), 1);
  await assert.rejects(database.deleteBooking(staff, randomUUID()), /NOT_FOUND/);
});

test("services can be added, hidden, edited and deleted, but not deleted once booked", async () => {
  const save = (id, changes = {}) => database.saveService(staff, id, {
    category_id: 1, name: "Timing Belt", description: "Timing belt inspected and replaced.",
    duration_minutes: 240, starting_price: 300, is_active: true, ...changes,
  });
  await save(null);
  await assert.rejects(save(null, { name: "timing belt" }), /NAME_TAKEN/);
  await assert.rejects(save(null, { name: "Other", category_id: 99 }), /CATEGORY_UNAVAILABLE/);
  const added = (await database.listCatalogue()).find((item) => item.name === "Timing Belt");
  await save(added.id, { is_active: false });
  assert.equal((await database.listCatalogue()).length, 8);
  await assert.rejects(book({ service: added.id, slot: 4 }), /SERVICE_UNAVAILABLE/);
  await database.deleteService(staff, added.id);
  await assert.rejects(database.deleteService(staff, service.id), /SERVICE_IN_USE/);
});

// Netlify Functions cannot require() an ES module. package.json holds jose at version 5 for this reason.
test("Firebase loads the way Netlify Functions load it", () => {
  const code = 'for (const part of ["app", "auth", "firestore"]) require("firebase-admin/" + part)';
  const run = spawnSync(process.execPath, ["--no-experimental-require-module", "-e", code], { encoding: "utf8", env: { ...process.env, NODE_OPTIONS: "" } });
  assert.equal(run.status, 0, run.stderr);
});
