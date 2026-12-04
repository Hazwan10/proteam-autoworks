import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { listBookings } from "@/lib/database";
import { formatDate, formatTime, todayInMalaysia } from "@/lib/format";
import { STATUSES, type Status } from "@/lib/site";
import { requireStaff } from "@/lib/staff";

type Filters = { status?: Status; date?: string; q?: string; page?: number };

function link(filters: Filters) {
  const query = new URLSearchParams();
  if (filters.status) query.set("status", filters.status);
  if (filters.date) query.set("date", filters.date);
  if (filters.q) query.set("q", filters.q);
  if (filters.page && filters.page > 1) query.set("page", String(filters.page));
  return query.size > 0 ? `/admin?${query}` : "/admin";
}

export default async function BookingsPage({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff();
  const params = await searchParams;
  const status = STATUSES.find((item) => item === params.status);
  const date = typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date) && !Number.isNaN(Date.parse(params.date))
    ? params.date : undefined;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 60) || undefined : undefined;
  const page = Math.min(Math.max(Math.trunc(Number(params.page)) || 1, 1), 10_000);

  const list = await listBookings(staff, { status, date, search: q, page });
  const all = STATUSES.reduce((sum, item) => sum + list.counts[item], 0);
  const pages = Math.max(Math.ceil(list.total / list.page_size), 1);
  const today = todayInMalaysia();
  const tabs = [{ label: "All", value: undefined, count: all }, ...STATUSES.map((item) => ({ label: item, value: item, count: list.counts[item] }))];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Bookings</h1>
        <Link href="/book" className="btn btn-primary">Add a booking</Link>
      </div>

      <form action="/admin" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[22rem_14rem_auto_auto_1fr] lg:items-end">
        {status && <input type="hidden" name="status" value={status} />}
        <div>
          <label htmlFor="q" className="mb-2 block font-medium">Name, plate or reference</label>
          <input id="q" name="q" type="search" key={q} defaultValue={q} maxLength={60} className="field" />
        </div>
        <div>
          <label htmlFor="date" className="mb-2 block font-medium">Drop-off date</label>
          <input id="date" name="date" type="date" key={date} defaultValue={date} className="field" />
        </div>
        <button type="submit" className="btn btn-secondary">Apply filters</button>
        {date === today
          ? <Link href={link({ status, q })} className="btn btn-secondary">Any date</Link>
          : <Link href={link({ status, q, date: today })} className="btn btn-secondary">Today</Link>}
      </form>

      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.label} href={link({ status: tab.value, date, q })} aria-current={tab.value === status ? "true" : undefined}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-field px-4 text-[15px] font-medium hover:border-navy hover:bg-steel aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white"
          >
            {tab.label} <span className="tabular-nums">{tab.count}</span>
          </Link>
        ))}
      </nav>

      {list.limited_to && (
        <p className="mt-6">Showing the latest {list.limited_to} bookings. Choose a drop-off date to see older ones.</p>
      )}

      {list.bookings.length === 0 ? (
        <div className="mt-8 border-y-2 border-navy py-12">
          {status || date || q ? (
            <>
              <p className="text-xl font-medium">No booking matches these filters.</p>
              <Link href="/admin" className="btn btn-secondary mt-5">Show all bookings</Link>
            </>
          ) : (
            <p className="text-xl font-medium">No bookings yet. New ones appear here as soon as customers submit them.</p>
          )}
        </div>
      ) : (
        <table className="mt-8 w-full text-left max-lg:block">
          <caption className="sr-only">Bookings, newest drop-off first</caption>
          <thead className="max-lg:sr-only">
            <tr className="border-b-2 border-navy">
              {["Drop-off", "Car", "Service", "Customer", "Status", "Reference"].map((heading) => (
                <th key={heading} scope="col" className="py-3 pr-4 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="max-lg:block max-lg:border-t-2 max-lg:border-navy">
            {list.bookings.map((booking) => (
              <tr key={booking.id} className="border-b border-line hover:bg-steel/60 max-lg:grid max-lg:grid-cols-[1fr_auto] max-lg:gap-x-4 max-lg:gap-y-1 max-lg:py-4">
                <td className="py-4 pr-4 max-lg:order-1 max-lg:p-0 lg:whitespace-nowrap">
                  {formatDate(booking.booking_date)}<span className="lg:block"> {formatTime(booking.start_time)}</span>
                </td>
                <td className="py-4 pr-4 max-lg:order-3 max-lg:p-0">
                  <span className="block font-medium">{booking.plate_number}</span>{booking.car_model}
                </td>
                <td className="py-4 pr-4 max-lg:order-5 max-lg:col-span-2 max-lg:p-0">{booking.service}</td>
                <td className="py-4 pr-4 max-lg:order-6 max-lg:col-span-2 max-lg:p-0">
                  {booking.customer_name}<span className="text-muted lg:block"> {booking.phone}</span>
                </td>
                <td className="py-4 pr-4 max-lg:order-2 max-lg:p-0"><StatusBadge status={booking.status} /></td>
                <td className="py-2 max-lg:order-7 max-lg:col-span-2 max-lg:p-0">
                  <Link href={`/admin/bookings/${booking.id}`} className="text-link inline-flex min-h-11 items-center whitespace-nowrap">
                    {booking.reference_id}<span className="sr-only">, open booking</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center gap-4">
          {page > 1 && <Link href={link({ status, date, q, page: page - 1 })} className="btn btn-secondary">Newer</Link>}
          <p>Page {page} of {pages}</p>
          {page < pages && <Link href={link({ status, date, q, page: page + 1 })} className="btn btn-secondary">Older</Link>}
        </nav>
      )}
    </>
  );
}
