// ProTeam Autoworks UTHM: starting data.
// Prices and durations are SAMPLE values. Replace them with ProTeam's own in the
// dashboard (Services), then set PRICES_ARE_SAMPLE to false in src/lib/site.ts.
// Every customer below is made up.

export const categories = ["Engine & Fluids", "Brakes & Suspension", "Electrical & Diagnostics", "Comfort & Custom"];

// category number, name, description, minutes, starting price in RM
export const services = [
  [1, "Engine Service", "Spark plugs, filters, belts and hoses checked, with worn parts replaced after you agree.", 180, 120],
  [1, "Oil & Fluids", "Engine oil and filter change, plus coolant, brake fluid and washer levels topped up.", 60, 80],
  [2, "Brake & Tyre", "Brake pads, discs and fluid inspected. Tyres checked for tread, pressure and rotation.", 90, 60],
  [2, "Suspension", "Shock absorbers, bushes, ball joints and links checked for knocks, leaks and play.", 150, 100],
  [3, "Electrical", "Battery, alternator, starter, lights and wiring faults traced and repaired.", 120, 50],
  [3, "OBD-II Diagnostics", "Warning light on? Fault codes are read from the car and explained in plain words.", 45, 40],
  [4, "Air Cond", "Cooling performance, gas pressure and leaks tested. Cabin filter cleaned or replaced.", 90, 80],
  [4, "Custom Work", "Accessories, fitting and one-off jobs. Describe the work at drop-off for a quotation.", 240, 150],
];

// Hourly drop-off from 8:00 AM to 4:00 PM, with no slot at 1:00 PM.
export const slotTimes = ["08:00", "09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00"];
export const SLOT_CAPACITY = 2;

// Add other public and university holidays here.
export const closedDates = { "2026-12-25": "Christmas Day" };

export const STAFF_NAME = "Duty Staff";

// "day" counts working days from the day the setup is run, so the dashboard always opens
// with recent work. Each remark moves the repair one status past Pending.
export const bookings = [
  { day: -4, slot: 2, service: "Oil & Fluids", name: "Nur Aisyah Rahman", phone: "0100000001", email: "aisyah@example.com", plate: "JQK4821", model: "Perodua Myvi 1.5",
    remarks: ["Oil and filter due at 85,000 km.", "Draining the old oil now.", "New oil and filter fitted. Next change at 95,000 km."] },
  { day: -3, slot: 4, service: "Brake & Tyre", name: "Lim Wei Jian", phone: "0100000002", email: null, plate: "WXY7310", model: "Honda City 2018",
    remarks: ["Front pads worn to 2 mm.", "Replacing the front pads.", "Front pads replaced and road tested."] },
  { day: -2, slot: 1, service: "Suspension", name: "Kavitha Suresh", phone: "0100000003", email: "kavitha@example.com", plate: "BMP2956", model: "Proton Saga 2016",
    remarks: ["Knocking traced to the left stabiliser link.", "Link is being replaced on both sides."] },
  { day: -1, slot: 3, service: "Air Cond", name: "Muhammad Haziq", phone: "0100000004", email: null, plate: "JTD1188", model: "Perodua Axia 2019",
    remarks: ["Gas pressure is low. Checking for a leak.", "Leak found at the hose joint. Seal being replaced."] },
  { day: -1, slot: 6, service: "OBD-II Diagnostics", name: "Siti Farhana", phone: "0100000005", email: "farhana@example.com", plate: "VFA6042", model: "Toyota Vios 2020",
    remarks: ["Code P0301 found: misfire on cylinder 1. Testing the coil."] },
  { day: 1, slot: 2, service: "Engine Service", name: "Daniel Anak Jimbun", phone: "0100000006", email: null, plate: "QAB3674", model: "Proton Persona 2017", remarks: [] },
  { day: 1, slot: 2, service: "Electrical", name: "Tan Mei Ling", phone: "0100000007", email: "meiling@example.com", plate: "JSU9025", model: "Nissan Almera 2015", remarks: [] },
  { day: 2, slot: 5, service: "Custom Work", name: "Arjun Pillai", phone: "0100000008", email: null, plate: "NDK5517", model: "Perodua Bezza 2021", remarks: [] },
];
