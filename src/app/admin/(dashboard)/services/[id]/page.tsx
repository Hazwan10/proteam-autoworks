import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteService } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/delete-button";
import { ServiceForm } from "@/components/admin/service-form";
import { listServices } from "@/lib/database";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: PageProps<"/admin/services/[id]">) {
  const staff = await requireStaff();
  const { id } = await params;
  const { categories, services } = await listServices(staff);
  const service = services.find((item) => item.id === id);
  if (!service) notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/services" className="text-link inline-flex min-h-11 items-center">All services</Link>
      <h1 className="mt-2 text-4xl">Edit {service.name}</h1>
      <ServiceForm categories={categories} service={service} />
      <section aria-labelledby="delete-section" className="mt-12 border-t border-line pt-8">
        <h2 id="delete-section" className="text-2xl">Delete this service</h2>
        {service.booking_count > 0 ? (
          <p className="mt-3">
            This service has {service.booking_count} {service.booking_count === 1 ? "booking" : "bookings"}, so it cannot be
            deleted. To stop new bookings, untick “Show in the catalogue” and save.
          </p>
        ) : (
          <div className="mt-5">
            <DeleteButton
              id={service.id} label="Delete service" title={`Delete ${service.name}?`} action={deleteService}
              warning="This removes the service from the catalogue for good."
            />
          </div>
        )}
      </section>
    </div>
  );
}
