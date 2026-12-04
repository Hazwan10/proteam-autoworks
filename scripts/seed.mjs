import { randomUUID } from "node:crypto";
import { addDays, isWeekend, todayInMalaysia } from "../src/lib/format.ts";
import { STATUSES } from "../src/lib/site.ts";
import * as data from "./seed-data.mjs";

const COLLECTIONS = ["bookings", "booking_counters", "services", "service_categories", "time_slots", "closed_dates"];

function workingDay(count) {
  let date = todayInMalaysia();
  for (let left = Math.abs(count); left > 0;) {
    date = addDays(date, Math.sign(count));
    if (!isWeekend(date) && !data.closedDates[date]) left -= 1;
  }
  return date;
}

/** Deletes every booking, service and setting. Staff access is kept. */
export async function clear(db) {
  for (const name of COLLECTIONS) await db.recursiveDelete(db.collection(name));
}

/** Writes the starting data in one batch, so it is saved completely or not at all. */
export async function seed(db) {
  const batch = db.batch();
  const now = new Date().toISOString();

  data.categories.forEach((name, index) => {
    batch.create(db.doc(`service_categories/${index + 1}`), { name, sort_order: index + 1 });
  });
  data.slotTimes.forEach((start_time, index) => {
    batch.create(db.doc(`time_slots/${index + 1}`), { start_time, capacity: data.SLOT_CAPACITY, is_active: true });
  });
  for (const [date, reason] of Object.entries(data.closedDates)) batch.create(db.doc(`closed_dates/${date}`), { reason });

  const services = {};
  for (const [index, [category_id, name, description, duration_minutes, starting_price]] of data.services.entries()) {
    // Fixed IDs, so links on a cached home page still work after the data is reset.
    const id = `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`;
    services[name] = { id, name, description, duration_minutes };
    batch.create(db.doc(`services/${id}`), {
      name, name_key: name.toLowerCase(), description, category_id, duration_minutes, starting_price,
      is_active: true, created_at: now, updated_at: now,
    });
  }

  const year = todayInMalaysia().slice(0, 4);
  data.bookings.forEach((item, index) => {
    const number = index + 1;
    const reference = `PT-${year}-${String(number).padStart(3, "0")}`;
    const booking_date = workingDay(item.day);
    const start_time = data.slotTimes[item.slot - 1];
    const bookedAt = Date.now() - 9 * 86_400_000 + number * 17 * 60_000;
    const dropOff = Date.parse(`${booking_date}T${start_time}:00+08:00`);
    // Booked online first, then worked on from the drop-off time.
    const updates = [null, ...item.remarks].map((remark, step) => ({
      id: randomUUID(), status: STATUSES[step], remark, staff: step === 0 ? null : data.STAFF_NAME,
      created_at: new Date(step === 0 ? bookedAt : dropOff + step * 35 * 60_000).toISOString(),
    }));
    const { id: service_id, ...service } = services[item.service];
    batch.create(db.doc(`bookings/${randomUUID()}`), {
      reference_id: reference, reference_key: reference.replaceAll("-", ""), service_id, service,
      time_slot_id: item.slot, booking_date, start_time, customer_name: item.name, phone: item.phone, email: item.email,
      plate_number: item.plate, car_model: item.model, status: updates.at(-1).status,
      created_at: updates[0].created_at, updated_at: updates.at(-1).created_at, updates,
    });
  });
  batch.create(db.doc(`booking_counters/${year}`), { last_number: data.bookings.length });
  await batch.commit();
}
