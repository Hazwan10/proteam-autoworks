import "server-only";
import { randomUUID } from "node:crypto";
import { FieldValue, type DocumentData, type DocumentSnapshot } from "firebase-admin/firestore";
import { dateProblem } from "./booking-rules.ts";
import { db } from "./firebase.ts";
import { todayInMalaysia } from "./format.ts";
import { STATUSES, type Status } from "./site.ts";
import type {
  Availability, Confirmation, Service, Staff, StaffBooking, StaffBookingList, StaffServiceList, TrackedBooking,
} from "./types.ts";

/** An error raised on purpose, such as SLOT_FULL. messages.ts holds the words for each code. */
export class DatabaseError extends Error {}

const PAGE_SIZE = 20;
const STAFF_LIST_LIMIT = 500;
const SLOT_CACHE_MS = 60_000;

const services = () => db().collection("services");
const categories = () => db().collection("service_categories");
const slots = () => db().collection("time_slots");
const closedDates = () => db().collection("closed_dates");
const counters = () => db().collection("booking_counters");
const staffProfiles = () => db().collection("staff_profiles");
const bookings = () => db().collection("bookings");

const plain = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");
const slotPassed = (date: string, time: string) => Date.parse(`${date}T${time}:00+08:00`) <= Date.now();
const newestFirst = (a: DocumentData, b: DocumentData) =>
  b.booking_date.localeCompare(a.booking_date)
  || b.start_time.localeCompare(a.start_time)
  || b.created_at.localeCompare(a.created_at);

async function categoryList() {
  const found = await categories().orderBy("sort_order").get();
  return found.docs.map((doc) => ({ id: Number(doc.id), name: doc.get("name") as string }));
}

function toService(doc: DocumentSnapshot, list: { id: number; name: string }[]): Service & { category_id: number } {
  const data = doc.data()!;
  return {
    id: doc.id,
    name: data.name,
    description: data.description,
    category_id: data.category_id,
    category: list.find((item) => item.id === data.category_id)?.name ?? "Other",
    duration_minutes: data.duration_minutes,
    starting_price: data.starting_price,
  };
}

function byCategory(list: { id: number }[]) {
  const position = (id: number) => list.findIndex((item) => item.id === id);
  return (a: { category_id: number; name: string }, b: { category_id: number; name: string }) =>
    position(a.category_id) - position(b.category_id) || a.name.localeCompare(b.name);
}

// ---------------------------------------------------------------- public

export async function listCatalogue(): Promise<Service[]> {
  const [list, found] = await Promise.all([categoryList(), services().where("is_active", "==", true).get()]);
  return found.docs.map((doc) => toService(doc, list)).sort(byCategory(list));
}

type SlotRow = { id: number; start_time: string; capacity: number };
let slotCache: { rows: SlotRow[]; until: number } | undefined;

/** Slots rarely change, so they are kept for a minute to save Firestore's free daily reads. */
async function activeSlots() {
  if (!slotCache || slotCache.until < Date.now()) {
    const found = await slots().where("is_active", "==", true).get();
    const rows = found.docs
      .map((doc) => ({ id: Number(doc.id), start_time: doc.get("start_time"), capacity: doc.get("capacity") }))
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
    slotCache = { rows, until: Date.now() + SLOT_CACHE_MS };
  }
  return slotCache.rows;
}

export async function getAvailability(date: string): Promise<Availability> {
  const problem = dateProblem(date);
  if (problem) return { date, problem, reason: null, slots: [] };

  const [closed, rows, booked] = await Promise.all([
    closedDates().doc(date).get(),
    activeSlots(),
    bookings().where("booking_date", "==", date).select("time_slot_id").get(),
  ]);
  if (closed.exists) return { date, problem: "DATE_CLOSED", reason: closed.get("reason"), slots: [] };

  return {
    date,
    problem: null,
    reason: null,
    slots: rows.map((slot) => {
      const passed = slotPassed(date, slot.start_time);
      const taken = booked.docs.filter((doc) => doc.get("time_slot_id") === slot.id).length;
      return { id: slot.id, start_time: slot.start_time, passed, remaining: passed ? 0 : Math.max(slot.capacity - taken, 0) };
    }),
  };
}

export type NewBooking = {
  service: string; slot: number; date: string; name: string; phone: string; email: string; plate: string; model: string;
};

export async function createBooking(input: NewBooking): Promise<Confirmation> {
  const problem = dateProblem(input.date);
  if (problem) throw new DatabaseError(problem);
  const plate = plain(input.plate);
  const year = todayInMalaysia().slice(0, 4);
  const counterRef = counters().doc(year);

  // Every booking reads and writes the year's counter, so two bookings can never be
  // saved at the same moment: Firestore makes one wait, then it counts the places again.
  return db().runTransaction(async (transaction) => {
    const [closed, service, slot, counter] = await transaction.getAll(
      closedDates().doc(input.date), services().doc(input.service), slots().doc(String(input.slot)), counterRef,
    );
    if (closed.exists) throw new DatabaseError("DATE_CLOSED");
    if (!service.get("is_active")) throw new DatabaseError("SERVICE_UNAVAILABLE");
    if (!slot.get("is_active")) throw new DatabaseError("SLOT_UNAVAILABLE");
    const startTime: string = slot.get("start_time");
    if (slotPassed(input.date, startTime)) throw new DatabaseError("SLOT_PASSED");

    const sameSlot = await transaction.get(
      bookings().where("booking_date", "==", input.date).where("time_slot_id", "==", input.slot),
    );
    if (sameSlot.docs.some((doc) => doc.get("plate_number") === plate)) throw new DatabaseError("ALREADY_BOOKED");
    if (sameSlot.size >= slot.get("capacity")) throw new DatabaseError("SLOT_FULL");

    const number = (counter.get("last_number") ?? 0) + 1;
    const reference = `PT-${year}-${String(number).padStart(3, "0")}`;
    const now = new Date().toISOString();
    const carModel = input.model.trim();

    transaction.set(counterRef, { last_number: number });
    transaction.create(bookings().doc(randomUUID()), {
      reference_id: reference,
      reference_key: plain(reference),
      service_id: service.id,
      // A copy, so the booking keeps the service as it was when the customer chose it.
      service: {
        name: service.get("name"),
        description: service.get("description"),
        duration_minutes: service.get("duration_minutes"),
      },
      time_slot_id: input.slot,
      booking_date: input.date,
      start_time: startTime,
      customer_name: input.name.trim(),
      phone: input.phone,
      email: input.email.trim() || null,
      plate_number: plate,
      car_model: carModel,
      status: "Pending",
      created_at: now,
      updated_at: now,
      updates: [{ id: randomUUID(), status: "Pending", remark: null, staff: null, created_at: now }],
    });
    return {
      reference_id: reference, service: service.get("name"), booking_date: input.date,
      start_time: startTime, plate_number: plate, car_model: carModel,
    };
  }, { maxAttempts: 10 });
}

/** Accepts a reference ID or a plate, in any case, with or without spaces and dashes. Never returns contact details. */
export async function trackBooking(query: string): Promise<TrackedBooking[]> {
  const key = plain(query);
  if (key.length < 2) return [];
  const field = /^PT\d{7,}$/.test(key) ? "reference_key" : "plate_number";
  const found = await bookings().where(field, "==", key).get();

  return found.docs.map((doc) => doc.data()).sort(newestFirst).slice(0, 5).map((data) => ({
    reference_id: data.reference_id,
    plate_number: data.plate_number,
    car_model: data.car_model,
    service: data.service.name,
    service_description: data.service.description,
    duration_minutes: data.service.duration_minutes,
    booking_date: data.booking_date,
    start_time: data.start_time,
    status: data.status,
    updated_at: data.updated_at,
    updates: data.updates
      .map(({ status, remark, created_at }: DocumentData) => ({ status, remark, created_at }))
      .reverse(),
  }));
}

// ---------------------------------------------------------------- staff
// Each function asks for the Staff record that staff.ts returns after checking the login.

export async function findStaff(id: string): Promise<Staff | null> {
  const profile = await staffProfiles().doc(id).get();
  return profile.exists ? { id, full_name: profile.get("full_name") } : null;
}

function requireProfile(staff: Staff | null): asserts staff is Staff {
  if (!staff) throw new DatabaseError("NOT_STAFF");
}

function toStaffRow(doc: DocumentSnapshot) {
  const data = doc.data()!;
  return {
    id: doc.id,
    reference_id: data.reference_id,
    customer_name: data.customer_name,
    phone: data.phone,
    plate_number: data.plate_number,
    car_model: data.car_model,
    service: data.service.name,
    booking_date: data.booking_date,
    start_time: data.start_time,
    status: data.status as Status,
  };
}

type ListFilters = { status?: Status; date?: string; search?: string; page?: number };

/** Firestore cannot search inside text, so the latest bookings are read and searched here. */
export async function listBookings(staff: Staff | null, filters: ListFilters = {}): Promise<StaffBookingList> {
  requireProfile(staff);
  const query = filters.date
    ? bookings().where("booking_date", "==", filters.date)
    : bookings().orderBy("booking_date", "desc").limit(STAFF_LIST_LIMIT);
  const found = await query.get();

  const search = filters.search?.trim().toLowerCase() ?? "";
  const key = plain(search);
  const matched = found.docs
    .filter((doc) => !search
      || doc.get("customer_name").toLowerCase().includes(search)
      || (key && (doc.get("plate_number").includes(key) || doc.get("reference_key").includes(key))))
    .sort((a, b) => newestFirst(a.data(), b.data()));
  const shown = filters.status ? matched.filter((doc) => doc.get("status") === filters.status) : matched;
  const start = (Math.max(filters.page ?? 1, 1) - 1) * PAGE_SIZE;

  return {
    total: shown.length,
    page_size: PAGE_SIZE,
    limited_to: !filters.date && found.size === STAFF_LIST_LIMIT ? STAFF_LIST_LIMIT : null,
    counts: Object.fromEntries(STATUSES.map((status) => [
      status, matched.filter((doc) => doc.get("status") === status).length,
    ])) as Record<Status, number>,
    bookings: shown.slice(start, start + PAGE_SIZE).map(toStaffRow),
  };
}

export async function getBooking(staff: Staff | null, id: string): Promise<StaffBooking | null> {
  requireProfile(staff);
  const doc = await bookings().doc(id).get();
  if (!doc.exists) return null;
  return {
    ...toStaffRow(doc),
    email: doc.get("email"),
    duration_minutes: doc.get("service.duration_minutes"),
    created_at: doc.get("created_at"),
    updates: doc.get("updates").reverse(),
  };
}

export async function updateBooking(staff: Staff | null, id: string, status: Status, remarkText: string) {
  requireProfile(staff);
  const remark = remarkText.trim() || null;
  const ref = bookings().doc(id);
  await db().runTransaction(async (transaction) => {
    const booking = await transaction.get(ref);
    if (!booking.exists) throw new DatabaseError("NOT_FOUND");
    if (booking.get("status") === status && !remark) throw new DatabaseError("NO_CHANGE");
    const now = new Date().toISOString();
    transaction.update(ref, {
      status,
      updated_at: now,
      updates: FieldValue.arrayUnion({ id: randomUUID(), status, remark, staff: staff.full_name, created_at: now }),
    });
  });
}

async function deleteExisting(collection: FirebaseFirestore.CollectionReference, id: string) {
  await db().runTransaction(async (transaction) => {
    const doc = await transaction.get(collection.doc(id));
    if (!doc.exists) throw new DatabaseError("NOT_FOUND");
    transaction.delete(doc.ref);
  });
}

export async function deleteBooking(staff: Staff | null, id: string) {
  requireProfile(staff);
  await deleteExisting(bookings(), id);
}

export async function listServices(staff: Staff | null): Promise<StaffServiceList> {
  requireProfile(staff);
  const [list, found] = await Promise.all([categoryList(), services().get()]);
  const rows = await Promise.all(found.docs.map(async (doc) => {
    const count = await bookings().where("service_id", "==", doc.id).count().get();
    return { ...toService(doc, list), is_active: doc.get("is_active") as boolean, booking_count: count.data().count };
  }));
  return { categories: list, services: rows.sort(byCategory(list)) };
}

export type ServiceInput = {
  category_id: number; name: string; description: string;
  duration_minutes: number; starting_price: number; is_active: boolean;
};

/** Adds a service when id is null, otherwise edits that service. */
export async function saveService(staff: Staff | null, id: string | null, input: ServiceInput) {
  requireProfile(staff);
  const ref = services().doc(id ?? randomUUID());
  const name = input.name.trim();
  const nameKey = name.toLowerCase();
  await db().runTransaction(async (transaction) => {
    const [current, category] = await transaction.getAll(ref, categories().doc(String(input.category_id)));
    const sameName = await transaction.get(services().where("name_key", "==", nameKey));
    if (id && !current.exists) throw new DatabaseError("NOT_FOUND");
    if (!category.exists) throw new DatabaseError("CATEGORY_UNAVAILABLE");
    if (sameName.docs.some((doc) => doc.id !== ref.id)) throw new DatabaseError("NAME_TAKEN");
    const now = new Date().toISOString();
    transaction.set(ref, {
      ...input, name, name_key: nameKey, description: input.description.trim(),
      created_at: current.get("created_at") ?? now, updated_at: now,
    });
  });
}

export async function deleteService(staff: Staff | null, id: string) {
  requireProfile(staff);
  await db().runTransaction(async (transaction) => {
    const service = await transaction.get(services().doc(id));
    const booked = await transaction.get(bookings().where("service_id", "==", id).limit(1));
    if (!service.exists) throw new DatabaseError("NOT_FOUND");
    if (!booked.empty) throw new DatabaseError("SERVICE_IN_USE");
    transaction.delete(service.ref);
  });
}
