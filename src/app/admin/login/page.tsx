import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { currentStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Staff Login", robots: { index: false } };

export default async function LoginPage() {
  if (await currentStaff()) redirect("/admin");
  const email = process.env.DEMO_STAFF_EMAIL;
  const password = process.env.DEMO_STAFF_PASSWORD;

  return (
    <>
      <header className="on-navy bg-navy">
        <div className="wrap flex h-16 items-center lg:h-[72px]">
          <Link href="/" aria-label="ProTeam Autoworks home" className="inline-flex min-h-11 items-center">
            <Image src="/logo.svg" alt="" width={135} height={26} unoptimized loading="eager" />
          </Link>
        </div>
      </header>
      <main className="wrap max-w-md py-12 lg:py-20">
        <h1 className="text-4xl">Staff login</h1>
        <p className="mt-3 text-lg">For ProTeam duty staff.</p>
        {email && password && (
          <section aria-labelledby="demo-title" className="mt-8 rounded-lg bg-amber-soft p-5">
            <h2 id="demo-title" className="text-lg font-medium tracking-normal">Demo login for assessment</h2>
            <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
              <dt>Email</dt><dd className="break-words font-medium">{email}</dd>
              <dt>Password</dt><dd className="break-words font-medium">{password}</dd>
            </dl>
          </section>
        )}
        <LoginForm />
      </main>
    </>
  );
}
