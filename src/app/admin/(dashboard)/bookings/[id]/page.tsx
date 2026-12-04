import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { deleteBooking } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/delete-button";
import { UpdateForm } from "@/components/admin/update-form";
import { StatusBadge } from "@/components/status-badge";
import { getBooking } from "@/lib/database";
import { formatDate, formatDateTime, formatDuration, formatTime } from "@/lib/format";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Booking" };

export default async function BookingPage({ params }: PageProps<"/admin/bookings/[id]">) {
  const staff = await requireStaff();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const booking = await getBooking(staff, id);
  if (!booking) notFound();

  const details = [
    ["Customer", booking.customer_name],
    ["Phone", <a key="phone" href={`tel:${booking.phone}`} className="text-link inline-flex min-h-11 items-center">{booking.phone}</a>],
    ["Email", booking.email
      ? <a key="email" href={`mailto:${booking.email}`} className="text-link inline-flex min-h-11 items-center break-all">{booking.email}</a>
      : "Not given"],
    ["Car", `${booking.car_model}, ${booking.plate_number}`],
    ["Service", `${booking.service}, about ${formatDuration(booking.duration_minutes)}`],
    ["Drop-off", `${formatDate(booking.booking_date)}, ${formatTime(booking.start_time)}`],
    ["Booked", formatDateTime(booking.created_at)],
  ] as const;

  return (
    <>
      <Link href="/admin" className="text-link inline-flex min-h-11 items-center">All bookings</Link>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <h1 className="text-4xl">{booking.reference_id}</h1>
        <StatusBadge status={booking.status} />
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_26rem] lg:gap-20">
        <div className="space-y-12">
          <section aria-labelledby="update-title">
            <h2 id="update-title" className="text-2xl">Update the repair</h2>
            <UpdateForm id={booking.id} status={booking.status} />
          </section>
          <section aria-labelledby="history-title">
            <h2 id="history-title" className="text-2xl">History</h2>
            <ol className="mt-4 border-t border-line">
              {booking.updates.map((update) => (
                <li key={update.id} className="border-b border-line py-4">
                  <p className="font-medium">{update.status}</p>
                  {update.remark && <p className="mt-1 break-words">{update.remark}</p>}
                  <p className="mt-1 text-[15px] text-muted">
                    {formatDateTime(update.created_at)}{update.staff && `, ${update.staff}`}
                  </p>
                </li>
              ))}
            </ol>
          </section>
          <DeleteButton
            id={booking.id} label="Delete booking" title={`Delete ${booking.reference_id}?`} action={deleteBooking}
            warning="This removes the booking, its remarks and the customer's details for good, and frees the time slot."
          />
        </div>

        <div className="max-lg:order-first">
          <section aria-labelledby="details-title" className="rounded-lg bg-steel p-6">
            <h2 id="details-title" className="text-2xl">Details</h2>
            <dl className="mt-4 space-y-3">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[15px] text-muted">{label}</dt>
                  <dd className="break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
