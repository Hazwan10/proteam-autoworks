import type { Metadata } from "next";
import Link from "next/link";
import { ServiceForm } from "@/components/admin/service-form";
import { listServices } from "@/lib/database";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Add a service" };

export default async function NewServicePage() {
  const staff = await requireStaff();
  const { categories } = await listServices(staff);
  return (
    <div className="max-w-2xl">
      <Link href="/admin/services" className="text-link inline-flex min-h-11 items-center">All services</Link>
      <h1 className="mt-2 text-4xl">Add a service</h1>
      <ServiceForm categories={categories} />
    </div>
  );
}
