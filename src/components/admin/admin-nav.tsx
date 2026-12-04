"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav() {
  const path = usePathname();
  const items = [
    { href: "/admin", label: "Bookings", current: path === "/admin" || path.startsWith("/admin/bookings") },
    { href: "/admin/services", label: "Services", current: path.startsWith("/admin/services") },
  ];
  return (
    <nav aria-label="Dashboard" className="flex">
      {items.map((item) => (
        <Link
          key={item.href} href={item.href} aria-current={item.current ? "page" : undefined}
          className="inline-flex h-14 items-center border-b-4 border-transparent px-3 font-medium text-white hover:border-on-navy aria-[current=page]:border-red sm:px-4 lg:h-[72px]"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
