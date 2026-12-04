import Image from "next/image";
import Link from "next/link";
import { Magnetic } from "@/components/magnetic";

const link = "inline-flex min-h-11 items-center whitespace-nowrap px-2 text-[15px] font-medium text-white underline-offset-8 hover:underline sm:px-3";

export function SiteHeader() {
  return (
    <header className="on-navy glass sticky top-3 z-20 mx-auto mt-3 flex h-16 w-[min(100%-1.5rem,82.5rem)] items-center justify-between gap-2 rounded-lg px-3 min-[84rem]:px-5">
      <a href="#main" className="btn btn-primary sr-only z-20 focus:not-sr-only focus:absolute focus:left-2 focus:top-2">
        Skip to content
      </a>
      <Link href="/" aria-label="ProTeam Autoworks home" className="inline-flex min-h-11 shrink-0 items-center">
        <Image src="/logo.svg" alt="" width={135} height={26} unoptimized loading="eager" className="h-5 w-auto sm:h-[26px]" />
      </Link>
      <nav aria-label="Main" className="flex items-center">
        <Link href="/#services" className={`${link} max-[389px]:hidden`}>Services</Link>
        <Link href="/track" className={link}>
          Track<span className="max-sm:sr-only">&nbsp;My Vehicle</span>
        </Link>
        <Magnetic className="ml-2 sm:ml-4">
          <Link href="/book" className="btn btn-primary min-h-11 whitespace-nowrap px-4 text-[15px] sm:px-5">
            Book<span className="max-sm:sr-only">&nbsp;a Service</span>
          </Link>
        </Magnetic>
      </nav>
    </header>
  );
}
