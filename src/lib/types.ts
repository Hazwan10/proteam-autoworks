import type { Status } from "./site";

export type Service = {
  id: string;
  name: string;
  description: string;
  category: string;
  duration_minutes: number;
  starting_price: number;
};

export type Slot = { id: number; start_time: string; remaining: number; passed: boolean };

export type Availability = {
  date: string;
  problem: string | null;
  reason: string | null;
  slots: Slot[];
};

export type Confirmation = {
  reference_id: string;
  service: string;
  booking_date: string;
  start_time: string;
  plate_number: string;
  car_model: string;
};

export type TrackedBooking = Confirmation & {
  service_description: string;
  duration_minutes: number;
  status: Status;
  updated_at: string;
  updates: { status: Status; remark: string | null; created_at: string }[];
};

export type Staff = { id: string; full_name: string };

export type StaffBookingRow = {
  id: string;
  reference_id: string;
  customer_name: string;
  phone: string;
  plate_number: string;
  car_model: string;
  service: string;
  booking_date: string;
  start_time: string;
  status: Status;
};

export type StaffBookingList = {
  total: number;
  page_size: number;
  /** Set when older bookings were left out of the list. */
  limited_to: number | null;
  counts: Record<Status, number>;
  bookings: StaffBookingRow[];
};

export type StaffBooking = StaffBookingRow & {
  email: string | null;
  duration_minutes: number;
  created_at: string;
  updates: { id: string; status: Status; remark: string | null; created_at: string; staff: string | null }[];
};

export type StaffService = Service & { category_id: number; is_active: boolean; booking_count: number };

export type StaffServiceList = {
  categories: { id: number; name: string }[];
  services: StaffService[];
};
