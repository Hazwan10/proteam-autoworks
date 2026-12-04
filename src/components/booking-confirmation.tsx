"use client";

import * as m from "motion/react-m";
import Link from "next/link";
import { Magnetic } from "@/components/magnetic";
import { useEffect, useRef, useState } from "react";
import { formatDate, formatTime } from "@/lib/format";
import type { Confirmation } from "@/lib/types";

export function BookingConfirmation({ booking, onBookAnother }: { booking: Confirmation; onBookAnother: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(booking.reference_id);
      setCopyStatus("Reference ID copied.");
    } catch {
      setCopyStatus("Copying is blocked by this browser. Write the ID down instead.");
    }
  }

  const details = [
    ["Service", booking.service],
    ["Drop-off", `${formatDate(booking.booking_date)}, ${formatTime(booking.start_time)}`],
    ["Car", `${booking.car_model}, ${booking.plate_number}`],
    ["Where", "Block G2, FKMP, UTHM"],
  ];

  return (
    <section aria-labelledby="booked-title" className="mx-auto max-w-3xl">
      <h1 id="booked-title" ref={heading} tabIndex={-1} className="text-4xl outline-none sm:text-5xl">Your service is booked</h1>
      <p className="mt-4 text-lg">Keep the Booking Reference ID. You need it, or your plate number, to track the repair.</p>

      <m.div
        initial={{ y: 36, scale: 0.96 }} animate={{ y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="mt-8 overflow-hidden rounded-lg border border-navy"
      >
        <div className="on-navy bg-navy p-6 text-white sm:p-8">
          <p className="text-on-navy">Booking Reference ID</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
            <p data-testid="reference" className="whitespace-nowrap text-4xl font-medium tracking-tight tabular-nums sm:text-6xl">
              {booking.reference_id}
            </p>
            <button type="button" onClick={copy} className="btn btn-on-navy">Copy ID</button>
          </div>
          <p role="status" className="mt-3 empty:hidden">{copyStatus}</p>
        </div>
        <dl className="grid gap-6 p-6 text-lg sm:grid-cols-2 sm:p-8">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-base text-muted">{label}</dt>
              <dd className="mt-0.5 break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </m.div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Magnetic><Link href={`/track?ref=${booking.reference_id}`} className="btn btn-primary">Track this booking</Link></Magnetic>
        <Magnetic><button type="button" onClick={onBookAnother} className="btn btn-secondary">Book another car</button></Magnetic>
      </div>
    </section>
  );
}
