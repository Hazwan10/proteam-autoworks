"use server";

import { bookingErrors, bookingSchema, type BookingErrors, type BookingValues } from "@/lib/booking-rules";
import { createBooking as saveBooking, DatabaseError } from "@/lib/database";
import { GENERIC_ERROR, messageFor } from "@/lib/messages";
import type { Confirmation } from "@/lib/types";

type Result =
  | { confirmation: Confirmation }
  | { errors: BookingErrors; message?: string };

const FIELD_FOR_CODE: Record<string, keyof BookingValues> = {
  SERVICE_UNAVAILABLE: "service",
  DATE_PAST: "date",
  DATE_TOO_FAR: "date",
  DATE_WEEKEND: "date",
  DATE_CLOSED: "date",
  SLOT_UNAVAILABLE: "slot",
  SLOT_PASSED: "slot",
  SLOT_FULL: "slot",
  ALREADY_BOOKED: "plate",
};

export async function createBooking(values: BookingValues): Promise<Result> {
  const parsed = bookingSchema.safeParse(values);
  if (!parsed.success) return { errors: bookingErrors(parsed.error) };

  const booking = parsed.data;
  try {
    return { confirmation: await saveBooking({ ...booking, slot: Number(booking.slot) }) };
  } catch (error) {
    if (error instanceof DatabaseError && FIELD_FOR_CODE[error.message]) {
      return { errors: { [FIELD_FOR_CODE[error.message]]: messageFor(error.message) } };
    }
    console.error(error);
    return { errors: {}, message: `${GENERIC_ERROR} Your booking was not saved.` };
  }
}
