import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Staff dashboard", robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <>
      <header className="on-navy bg-navy text-white">
        <a href="#main" className="btn btn-primary sr-only z-20 focus:not-sr-only focus:absolute focus:left-4 focus:top-2">
          Skip to content
        </a>
        <div className="wrap flex flex-wrap items-center gap-x-8 lg:flex-nowrap">
          <Link href="/" aria-label="View the public website" className="inline-flex min-h-14 items-center">
            <Image src="/logo.svg" alt="" width={135} height={26} unoptimized loading="eager" />
          </Link>
          <div className="order-last -mx-3 w-full sm:-mx-4 lg:order-none lg:mx-0 lg:w-auto"><AdminNav /></div>
          <form action={logout} className="ml-auto flex items-center gap-4">
            <span className="text-on-navy max-sm:sr-only">{staff.full_name}</span>
            <button type="submit" className="min-h-11 px-2 font-medium underline-offset-4 hover:underline">Log out</button>
          </form>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="wrap py-8 outline-none lg:py-12">{children}</main>
    </>
  );
}
