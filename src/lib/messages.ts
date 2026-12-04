// database.ts raises short codes. These are the words people see for them.
const MESSAGES: Record<string, string> = {
  DATE_INVALID: "Choose a drop-off date.",
  DATE_PAST: "That date has passed. Choose today or a later weekday.",
  DATE_TOO_FAR: "Bookings open 30 days ahead. Choose an earlier date.",
  DATE_WEEKEND: "The workshop is closed on weekends. Choose a date from Monday to Friday.",
  DATE_CLOSED: "The workshop is closed on that date. Choose another weekday.",
  SERVICE_UNAVAILABLE: "That service is no longer offered. Choose another one.",
  SLOT_UNAVAILABLE: "That time slot is no longer offered. Choose another one.",
  SLOT_PASSED: "That time has passed. Choose a later slot.",
  SLOT_FULL: "That slot has just been filled. Choose another time.",
  ALREADY_BOOKED: "This plate number already has a booking at that time. Use Track My Vehicle to see it.",
  NOT_STAFF: "Your session has ended. Log in again.",
  NOT_FOUND: "That record no longer exists. It may have been deleted.",
  NO_CHANGE: "Choose a new status or write a remark before saving.",
  CATEGORY_UNAVAILABLE: "That category no longer exists. Choose another one.",
  NAME_TAKEN: "Another service already has this name.",
  SERVICE_IN_USE: "This service has bookings, so it cannot be deleted. Hide it from the catalogue instead.",
};

export const GENERIC_ERROR = "The booking system did not respond. Check your connection and try again.";

export function messageFor(code: string) {
  return MESSAGES[code] ?? GENERIC_ERROR;
}
