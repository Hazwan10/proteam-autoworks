import type { Metadata } from "next";
import Link from "next/link";
import { listServices } from "@/lib/database";
import { formatDuration, formatPrice } from "@/lib/format";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const staff = await requireStaff();
  const { services } = await listServices(staff);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Services</h1>
        <Link href="/admin/services/new" className="btn btn-primary">Add a service</Link>
      </div>
      {services.length === 0 ? (
        <p className="mt-8 border-y-2 border-navy py-12 text-xl font-medium">No services yet. Add one to open online booking.</p>
      ) : (
        <ul className="mt-8 border-t-2 border-navy">
          {services.map((service) => (
            <li key={service.id} className="grid gap-x-8 gap-y-1 border-b border-line py-4 hover:bg-steel/60 sm:grid-cols-[1fr_auto] lg:grid-cols-[1fr_8rem_8rem_8rem_auto] lg:items-center">
              <div>
                <h2 className="text-xl font-medium">{service.name}</h2>
                <p className="text-muted">{service.category}</p>
              </div>
              <p className="sm:max-lg:col-start-1">{formatDuration(service.duration_minutes)}, from {formatPrice(service.starting_price)}</p>
              <p className="sm:max-lg:col-start-1">{service.booking_count} {service.booking_count === 1 ? "booking" : "bookings"}</p>
              <p className={`sm:max-lg:col-start-1 ${service.is_active ? "" : "font-medium text-red"}`}>{service.is_active ? "In catalogue" : "Hidden"}</p>
              <Link
                href={`/admin/services/${service.id}`} aria-label={`Edit ${service.name}`}
                className="btn btn-secondary mt-2 sm:max-lg:col-start-2 sm:max-lg:row-span-4 sm:max-lg:row-start-1 sm:max-lg:self-center lg:mt-0"
              >
                Edit
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
