import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap max-w-3xl py-12 text-lg leading-relaxed lg:py-20">
      <h1 className="text-4xl sm:text-5xl">How booking details are used</h1>
      <h2 className="mt-10 text-2xl">What is saved</h2>
      <p className="mt-3">
        A booking saves your name, phone number, email address if you give one, plate number, car model, chosen service
        and drop-off time. It also keeps the repair statuses and technician remarks added later.
      </p>
      <h2 className="mt-10 text-2xl">Who can see it</h2>
      <p className="mt-3">
        Staff who log in can see the whole booking. Anyone who enters your plate number or Booking Reference ID on the
        tracking page can see the car, service, drop-off time, status and remarks. That page never shows your name,
        phone number or email address.
      </p>
      <h2 className="mt-10 text-2xl">Cookies</h2>
      <p className="mt-3">Booking and tracking use no cookies. Staff login uses one to keep the session open.</p>
      <h2 className="mt-10 text-2xl">Removing a booking</h2>
      <p className="mt-3">Ask the duty staff at Block G2. Deleting a booking removes its details, statuses and remarks.</p>
    </div>
  );
}
