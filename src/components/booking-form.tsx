"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useTransition, type FormEvent } from "react";
import { createBooking } from "@/app/(site)/book/actions";
import { BookingConfirmation } from "@/components/booking-confirmation";
import { Field } from "@/components/field";
import { Magnetic } from "@/components/magnetic";
import { bookingErrors, bookingSchema, dateError, type BookingErrors, type BookingValues } from "@/lib/booking-rules";
import { formatDate, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { GENERIC_ERROR, messageFor } from "@/lib/messages";
import type { Availability, Confirmation, Service } from "@/lib/types";

const REFRESH_MS = 30_000;
const FIELD_ORDER: (keyof BookingValues)[] = ["service", "date", "slot", "plate", "model", "name", "phone", "email"];

type Props = { services: Service[]; initialService: string; minDate: string; maxDate: string };

export function BookingForm({ services, initialService, minDate, maxDate }: Props) {
  const empty: BookingValues = {
    service: initialService, date: "", slot: "", plate: "", model: "", name: "", phone: "", email: "",
  };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [pending, startTransition] = useTransition();
  const { availability, failed, reload, forget } = useAvailability(values.date);

  const service = services.find((item) => item.id === values.service);
  const slot = availability?.slots.find((item) => String(item.id) === values.slot);
  const chosenSlotGone = Boolean(slot && slot.remaining === 0);

  function set(field: keyof BookingValues, value: string) {
    setValues((old) => ({ ...old, [field]: value, ...(field === "date" && { slot: "" }) }));
    setErrors((old) => ({ ...old, [field]: undefined, ...(field === "date" && { slot: undefined }) }));
  }

  function showErrors(next: BookingErrors) {
    setErrors(next);
    const first = FIELD_ORDER.find((field) => next[field]);
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const parsed = bookingSchema.safeParse(values);
    const found = parsed.success ? {} : bookingErrors(parsed.error);
    if (chosenSlotGone) found.slot = messageFor("SLOT_FULL");
    if (Object.keys(found).length > 0) return showErrors(found);

    startTransition(async () => {
      try {
        const result = await createBooking(values);
        if ("confirmation" in result) {
          setConfirmation(result.confirmation);
          return;
        }
        if (result.message) setMessage(result.message);
        if (result.errors.slot) set("slot", "");
        showErrors(result.errors);
        reload();
      } catch {
        setMessage(GENERIC_ERROR);
      }
    });
  }

  if (confirmation) {
    return (
      <BookingConfirmation
        booking={confirmation}
        onBookAnother={() => {
          setConfirmation(null);
          forget();
          setValues({ ...empty, service: "" });
        }}
      />
    );
  }

  const closedMessage = availability?.problem && (availability.reason
    ? `The workshop is closed on that date for ${availability.reason}. Choose another weekday.`
    : messageFor(availability.problem));
  const dateProblem = (values.date && (dateError(values.date) ?? closedMessage)) || undefined;
  const errorCount = Object.values(errors).filter(Boolean).length;
  const input = (field: keyof BookingValues) => ({
    name: field,
    className: "field",
    value: values[field],
    onChange: (event: { target: { value: string } }) => set(field, event.target.value),
  });

  return (
    <>
      <h1 className="text-4xl sm:text-5xl">Book a car service</h1>
      <p className="mt-4 max-w-[60ch] text-lg">
        Choose a weekday drop-off time. You get a Booking Reference ID as soon as you submit.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,42rem)_1fr] lg:gap-20">
        <form onSubmit={submit} noValidate className="space-y-12">
          <fieldset className="space-y-6">
            <legend className="mb-6 text-2xl font-medium tracking-tight">Service and drop-off time</legend>
            <Field id="service" label="Service" error={errors.service}>
              {(props) => (
                <select {...props} {...input("service")} required>
                  <option value="">Choose a service</option>
                  {services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              )}
            </Field>
            <Field id="date" label="Drop-off date" hint="Monday to Friday, up to 30 days ahead." error={errors.date ?? dateProblem}>
              {(props) => <input {...props} {...input("date")} type="date" min={minDate} max={maxDate} required />}
            </Field>

            <fieldset id="slot" tabIndex={-1} aria-describedby={errors.slot ? "slot-error" : undefined}>
              <legend className="mb-2 font-medium">Drop-off time</legend>
              {!values.date || dateProblem ? (
                <p className="text-muted">Choose an open date to see the free times.</p>
              ) : failed ? (
                <div role="alert">
                  <p>The free times could not be loaded.</p>
                  <button type="button" onClick={reload} className="btn btn-secondary mt-3">Load times again</button>
                </div>
              ) : !availability ? (
                <p role="status" className="text-muted">Checking free times for {formatDate(values.date)}.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {availability.slots.map((item) => (
                    <SlotOption
                      key={item.id} slot={item} checked={values.slot === String(item.id)}
                      onChoose={() => set("slot", String(item.id))}
                    />
                  ))}
                </div>
              )}
              {(errors.slot || chosenSlotGone) && (
                <p id="slot-error" role="alert" className="mt-2 font-medium text-red">
                  {errors.slot ?? messageFor("SLOT_FULL")}
                </p>
              )}
            </fieldset>
          </fieldset>

          <fieldset>
            <legend className="text-2xl font-medium tracking-tight">Your car</legend>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field id="plate" label="Plate number" error={errors.plate}>
                {(props) => (
                  <input
                    {...props} {...input("plate")} type="text" autoComplete="off" autoCapitalize="characters"
                    spellCheck={false} maxLength={15} required
                  />
                )}
              </Field>
              <Field id="model" label="Car model" error={errors.model}>
                {(props) => <input {...props} {...input("model")} type="text" autoComplete="off" maxLength={80} required />}
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-2xl font-medium tracking-tight">Your details</legend>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="name" label="Name" error={errors.name}>
                  {(props) => <input {...props} {...input("name")} type="text" autoComplete="name" maxLength={100} required />}
                </Field>
              </div>
              <Field id="phone" label="Phone number" error={errors.phone}>
                {(props) => <input {...props} {...input("phone")} type="tel" autoComplete="tel" maxLength={20} required />}
              </Field>
              <Field id="email" label="Email (optional)" error={errors.email}>
                {(props) => <input {...props} {...input("email")} type="email" autoComplete="email" maxLength={200} />}
              </Field>
            </div>
          </fieldset>

          <div>
            <Magnetic className="max-sm:w-full">
              <button type="submit" disabled={pending} className="btn btn-primary">
                {pending ? "Saving your booking" : "Book this service"}
              </button>
            </Magnetic>
            <p role="alert" className="mt-3 font-medium text-red empty:hidden">
              {message || (errorCount > 0 ? `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} a change before you can book.` : "")}
            </p>
            <p className="mt-4 text-[15px] text-muted">
              Staff use these details to manage your booking.{" "}
              <Link href="/privacy" className="text-link inline-flex min-h-11 items-center text-navy">Read how they are used</Link>
            </p>
          </div>
        </form>

        <aside aria-labelledby="summary-title" className="self-start rounded-lg bg-steel p-8 max-lg:hidden lg:sticky lg:top-28">
          <h2 id="summary-title" className="text-2xl">Your booking</h2>
          <dl className="mt-6 space-y-5">
            <div>
              <dt className="text-muted">Service</dt>
              <dd className="mt-0.5 text-lg font-medium">{service?.name ?? "Not chosen yet"}</dd>
              {service && (
                <dd className="mt-1">
                  About {formatDuration(service.duration_minutes)}, from {formatPrice(service.starting_price)}
                </dd>
              )}
            </div>
            <div>
              <dt className="text-muted">Drop-off</dt>
              <dd className="mt-0.5 text-lg font-medium">
                {values.date && !dateProblem
                  ? `${formatDate(values.date)}${slot ? `, ${formatTime(slot.start_time)}` : ""}`
                  : "Not chosen yet"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Where</dt>
              <dd className="mt-0.5 text-lg font-medium">Block G2, FKMP, UTHM</dd>
            </div>
          </dl>
        </aside>
      </div>
    </>
  );
}

type SlotProps = { slot: Availability["slots"][number]; checked: boolean; onChoose: () => void };

function SlotOption({ slot, checked, onChoose }: SlotProps) {
  const full = slot.remaining === 0;
  const places = slot.remaining === 1 ? "1 place left" : `${slot.remaining} places left`;
  return (
    <div>
      <input
        type="radio" name="slot" id={`slot-${slot.id}`} value={slot.id} required
        className="peer sr-only" disabled={full} checked={checked} onChange={onChoose}
      />
      <label
        htmlFor={`slot-${slot.id}`}
        className="flex min-h-16 flex-col justify-center rounded-sm border border-field px-3 transition-colors hover:border-navy hover:bg-steel peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red peer-disabled:border-line peer-disabled:bg-steel peer-disabled:text-muted"
      >
        <span className={`font-medium ${full ? "line-through" : ""}`}>{formatTime(slot.start_time)}</span>
        <span className="text-sm">{slot.passed ? "Passed" : full ? "Full" : places}</span>
      </label>
    </div>
  );
}

/** Free places for a date, refreshed every 30 seconds while the page is in view. */
function useAvailability(date: string) {
  const [result, setResult] = useState<{ date: string; availability: Availability | null }>();
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((value) => value + 1), []);
  // After a booking the saved counts are one place too high.
  const forget = useCallback(() => setResult(undefined), []);

  useEffect(() => {
    if (!date || dateError(date)) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/availability?date=${date}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Availability returned ${response.status}`);
        setResult({ date, availability: await response.json() });
      } catch {
        if (!controller.signal.aborted) setResult({ date, availability: null });
      }
    }
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [date, version]);

  // A result for the previous date is ignored, so old places never show under a new date.
  const current = result?.date === date ? result : undefined;
  return { availability: current?.availability ?? null, failed: current?.availability === null, reload, forget };
}
