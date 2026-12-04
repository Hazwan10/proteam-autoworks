import type { Metadata } from "next";
import Link from "next/link";
import { SiteEffects } from "@/components/site-effects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteEffects>
      <SiteHeader />
      <main id="main" className="wrap py-20">
        <h1 className="text-4xl sm:text-5xl">This page does not exist</h1>
        <p className="mt-5 text-lg">The address may be mistyped, or the record was deleted.</p>
        <Link href="/" className="btn btn-primary mt-8">Go to the home page</Link>
      </main>
      <SiteFooter />
    </SiteEffects>
  );
}
