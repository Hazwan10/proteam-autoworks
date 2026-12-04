import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

const links = [
  ["/#services", "Services"],
  ["/book", "Book a Service"],
  ["/track", "Track My Vehicle"],
  ["/admin", "Staff Login"],
  ["/privacy", "Privacy"],
  ["/credits", "Photo credits"],
] as const;

export function SiteFooter() {
  return (
    <footer className="on-navy mt-auto bg-navy text-on-navy">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1fr_auto] md:py-16">
        <div>
          <Image src="/logo.svg" alt="ProTeam" width={156} height={30} unoptimized />
          <address className="mt-6 not-italic leading-7">
            {site.address.map((line) => <span key={line} className="block">{line}</span>)}
          </address>
          <p className="mt-3">{site.hours}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 md:gap-x-16">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center text-white underline-offset-4 hover:underline">{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
