"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Magnetic } from "@/components/magnetic";
import { ProgressSteps } from "@/components/progress-steps";
import { formatDate, formatDateTime, formatDuration, formatTime } from "@/lib/format";
import { STATUS_MEANING } from "@/lib/site";
import type { TrackedBooking } from "@/lib/types";

const REFRESH_MS = 20_000;

type State =
  | { name: "idle" | "loading" | "failed" }
  | { name: "done"; bookings: TrackedBooking[]; checkedAt: string; stale: boolean };

export function VehicleTracker({ initialQuery }: { initialQuery: string }) {
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState("");
  const [state, setState] = useState<State>({ name: initialQuery ? "loading" : "idle" });
  const field = useRef<HTMLInputElement>(null);
  const latest = useRef(0);

  const load = useCallback(async (text: string) => {
    const request = ++latest.current;
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
      if (!response.ok) throw new Error(`Tracking returned ${response.status}`);
      const bookings: TrackedBooking[] = await response.json();
      if (request !== latest.current) return;
      setState({ name: "done", bookings, checkedAt: new Date().toISOString(), stale: false });
    } catch {
      if (request !== latest.current) return;
      // A failed refresh keeps the last known status on screen and says it is old.
      setState((old) => (old.name === "done" ? { ...old, stale: true } : { name: "failed" }));
    }
  }, []);

  useEffect(() => {
    if (!query) return;
    const first = setTimeout(() => load(query));
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load(query);
    }, REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [query, load]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (text.replace(/[^A-Za-z0-9]/g, "").length < 2) {
      setError("Enter a Booking Reference ID such as PT-2026-001, or a plate number.");
      field.current?.focus();
      return;
    }
    setError("");
    setState({ name: "loading" });
    if (text === query) load(text);
    else setQuery(text);
  }

  function tryAgain() {
    setState({ name: "loading" });
    load(query);
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="mt-8 max-w-2xl">
        <label htmlFor="query" className="mb-2 block font-medium">Booking Reference ID or plate number</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            ref={field} id="query" type="text" className="field text-lg" autoComplete="off" autoCapitalize="characters"
            spellCheck={false} maxLength={40} value={input} onChange={(event) => setInput(event.target.value)}
            aria-invalid={Boolean(error)} aria-describedby={error ? "query-error" : undefined}
          />
          <Magnetic className="shrink-0"><button type="submit" className="btn btn-primary">Check status</button></Magnetic>
        </div>
        {error && <p id="query-error" className="mt-2 font-medium text-red">{error}</p>}
      </form>

      <div className="mt-10" aria-live="polite">
        {state.name === "loading" && <p className="text-lg">Looking up {input.trim()}.</p>}

        {state.name === "failed" && (
          <div className="max-w-2xl border-y-2 border-navy py-8">
            <p className="text-xl font-medium">The status could not be loaded.</p>
            <button type="button" className="btn btn-secondary mt-5" onClick={tryAgain}>Try again</button>
          </div>
        )}

        {state.name === "done" && state.bookings.length === 0 && (
          <div className="max-w-2xl border-y-2 border-navy py-8">
            <h2 className="text-2xl">No booking found for {query}</h2>
            <p className="mt-3 text-lg">Check for a mistyped letter or number. Reference IDs look like PT-2026-001.</p>
            <Link href="/book" className="btn btn-secondary mt-5">Book a Service</Link>
          </div>
        )}

        {state.name === "done" && state.bookings.length > 0 && (
          <div className="space-y-10">
            {state.bookings.map((booking) => <TrackedCard key={booking.reference_id} booking={booking} />)}
          </div>
        )}
      </div>

      {state.name === "done" && state.bookings.length > 0 && (
        <p className={`mt-5 text-[15px] ${state.stale ? "font-medium text-red" : "text-muted"}`}>
          {state.stale
            ? `The latest check failed. This is the status from ${formatDateTime(state.checkedAt)}.`
            : `Checked ${formatDateTime(state.checkedAt)}. This page checks again every 20 seconds.`}
        </p>
      )}
    </>
  );
}

function TrackedCard({ booking }: { booking: TrackedBooking }) {
  const remarks = booking.updates.filter((update) => update.remark);
  return (
    <article aria-label={`Booking ${booking.reference_id}`} className="rounded-lg border border-navy">
      <div className="p-5 sm:p-8">
        <p className="text-muted">{booking.reference_id}, updated {formatDateTime(booking.updated_at)}</p>
        <h2 className="mt-2 text-3xl sm:text-5xl">{booking.status}</h2>
        <p className="mt-3 text-lg">{STATUS_MEANING[booking.status]}</p>
        <div className="mt-8"><ProgressSteps status={booking.status} /></div>
      </div>

      <div className="grid border-t border-line md:grid-cols-2">
        <section className="p-5 sm:p-8">
          <h3 className="text-xl font-medium tracking-tight">Technician remarks</h3>
          {remarks.length > 0 ? (
            <ul className="mt-4 space-y-5">
              {remarks.map((update) => (
                <li key={update.created_at}>
                  <p className="break-words text-lg">{update.remark}</p>
                  <p className="mt-1 text-[15px] text-muted">{update.status}, {formatDateTime(update.created_at)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4">No remarks yet. They appear here once a technician has looked at the car.</p>
          )}
        </section>
        <section className="border-line bg-steel p-5 max-md:rounded-b-lg max-md:border-t sm:p-8 md:rounded-br-lg md:border-l">
          <h3 className="text-xl font-medium tracking-tight">Service details</h3>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-muted">Service</dt>
              <dd className="font-medium">{booking.service}</dd>
              <dd className="mt-1">{booking.service_description} Takes about {formatDuration(booking.duration_minutes)}.</dd>
            </div>
            <div>
              <dt className="text-muted">Car</dt>
              <dd className="break-words font-medium">{booking.car_model}, {booking.plate_number}</dd>
            </div>
            <div>
              <dt className="text-muted">Drop-off</dt>
              <dd className="font-medium">{formatDate(booking.booking_date)}, {formatTime(booking.start_time)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </article>
  );
}
