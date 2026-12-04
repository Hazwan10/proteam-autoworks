export const site = {
  name: "ProTeam Autoworks UTHM",
  address: ["Block G2, FKMP", "Universiti Tun Hussein Onn Malaysia", "Parit Raja, Johor"],
  hours: "Monday to Friday, 8:00 AM to 5:00 PM",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Fakulti+Kejuruteraan+Mekanikal+dan+Pembuatan+UTHM+Parit+Raja",
};

// True until ProTeam's own prices and durations are entered in the dashboard.
// While true, the catalogue tells visitors that the figures are samples.
export const PRICES_ARE_SAMPLE = true;

export const STATUSES = ["Pending", "Diagnosing", "In Progress", "Ready for Pickup"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_MEANING: Record<Status, string> = {
  Pending: "Your booking is saved. Bring the car at your drop-off time.",
  Diagnosing: "A technician is finding out what the car needs.",
  "In Progress": "The work is being done.",
  "Ready for Pickup": "The work is finished and you can collect the car.",
};
