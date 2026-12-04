import { z } from "zod";
import { addDays, isWeekend, todayInMalaysia } from "./format.ts";
import { messageFor } from "./messages.ts";

export const BOOKING_WINDOW_DAYS = 30;

/** A code saying why a date cannot be booked, or null. Holidays are checked in database.ts. */
export function dateProblem(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return "DATE_INVALID";
  const today = todayInMalaysia();
  if (date < today) return "DATE_PAST";
  if (date > addDays(today, BOOKING_WINDOW_DAYS)) return "DATE_TOO_FAR";
  if (isWeekend(date)) return "DATE_WEEKEND";
  return null;
}

export function dateError(date: string) {
  const problem = dateProblem(date);
  return problem && messageFor(problem);
}

export const bookingSchema = z.object({
  service: z.uuid("Choose a service."),
  date: z.string().superRefine((date, context) => {
    const message = dateError(date);
    if (message) context.addIssue({ code: "custom", message });
  }),
  slot: z.string().regex(/^\d+$/, "Choose a drop-off time."),
  plate: z.string()
    .transform((value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
    .refine((value) => /^(?=.*[A-Z])(?=.*\d)[A-Z0-9]{2,12}$/.test(value), "Enter the full plate number, such as JQK 4821."),
  model: z.string().trim().min(2, "Enter the make and model, such as Perodua Myvi.").max(80, "Use 80 characters or fewer."),
  name: z.string().trim().min(2, "Enter your name.").max(100, "Use 100 characters or fewer."),
  phone: z.string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .refine((value) => /^(\+?60|0)\d{8,10}$/.test(value), "Enter a Malaysian phone number, such as 012-345 6789."),
  email: z.string().trim().max(200, "Use 200 characters or fewer.")
    .refine((value) => value === "" || z.email().safeParse(value).success, "Enter an email address such as name@example.com, or leave this empty."),
});

export type BookingValues = z.input<typeof bookingSchema>;
export type BookingErrors = Partial<Record<keyof BookingValues, string>>;

export function bookingErrors(error: z.ZodError): BookingErrors {
  const errors: BookingErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof BookingValues;
    errors[field] ??= issue.message;
  }
  return errors;
}
