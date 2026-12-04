import Image from "next/image";
import Link from "next/link";
import { HomeScenes } from "@/components/home-scenes";
import { Magnetic } from "@/components/magnetic";
import { ServiceCatalogue } from "@/components/service-catalogue";
import { getCatalogue } from "@/lib/catalogue";
import { site, STATUS_MEANING, STATUSES } from "@/lib/site";

// The page is served from cache and rebuilt at most once a minute. Saving a
// service in the dashboard rebuilds it at once.
export const revalidate = 60;

export default async function HomePage() {
  const services = await getCatalogue();

  return (
    <>
      <HomeScenes />
      {/* Pulled up 4.75rem so the photo runs behind the glass header. */}
      <section
        data-scene="hero" aria-labelledby="hero-title"
        className="on-navy relative isolate -mt-[4.75rem] flex min-h-[min(88svh,58rem)] items-end overflow-hidden bg-navy text-white lg:min-h-[min(100svh,64rem)] lg:items-center"
      >
        <div data-scene="hero-photo" className="absolute inset-0 -z-10">
        <Image
          src="/images/workshop-hero.jpg" alt="Silver car raised in a workshop bay with its front wheel showing"
          width={2400} height={1600} preload fetchPriority="high" sizes="(min-width: 1024px) 100vw, 170vw" quality={70}
            className="hero-photo-in size-full object-cover object-[62%_50%] lg:object-[50%_50%]"
          />
        </div>
        <div className="w-full px-3 pb-3 pt-28 sm:wrap sm:px-0 sm:pb-8 lg:py-28">
          <div className="glass hero-panel-in bg-navy/62 rounded-lg p-6 sm:p-10 lg:max-w-[38rem] lg:p-12">
            <h1 id="hero-title" className="text-[2.5rem] sm:text-6xl lg:text-[4.25rem]">Car servicing at Block G2, UTHM</h1>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
              ProTeam Autoworks is the student-run workshop at FKMP. Open {site.hours}.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Magnetic><Link href="/book" className="btn btn-primary">Book a Service</Link></Magnetic>
              <Magnetic><Link href="/track" className="btn btn-on-navy">Track My Vehicle</Link></Magnetic>
            </div>
          </div>
        </div>
      </section>

      <section id="services" aria-labelledby="services-title" className="wrap py-16 lg:py-24">
        <h2 id="services-title" className="text-3xl sm:text-5xl">Services and starting prices</h2>
        {services ? (
          services.length > 0 ? <ServiceCatalogue services={services} /> : (
            <p className="mt-8 text-lg">No services are listed at the moment. Ask at Block G2 during opening hours.</p>
          )
        ) : (
          <div role="alert" className="mt-8 border-y-2 border-navy py-10">
            <p className="text-xl font-medium">The service list could not be loaded.</p>
            <p className="mt-2">Reload the page in a minute. If it keeps happening, visit Block G2 during opening hours.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="tracking-title" className="on-navy bg-navy text-white">
        <div className="wrap grid gap-10 py-16 lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-20 lg:py-24">
          <div>
            <h2 id="tracking-title" className="text-3xl sm:text-5xl">Repair status, from booking to pickup</h2>
            <p className="mt-5 max-w-[52ch] text-lg text-on-navy">
              Enter your Booking Reference ID or plate number to see the current status and the technician’s remarks.
            </p>
            <ol data-scene="stages" className="mt-9 space-y-5">
              {STATUSES.map((status) => (
                <li key={status} className="grid grid-cols-[2rem_1fr] gap-x-4">
                  <span aria-hidden="true" className="ml-[3px] mt-1 h-5 -skew-x-[17deg] overflow-hidden rounded-xs bg-white/20">
                    <span data-scene="stage" className="block h-full origin-left bg-red" />
                  </span>
                  <div>
                    <h3 className="text-xl font-medium leading-snug">{status}</h3>
                    <p className="mt-1 text-on-navy">{STATUS_MEANING[status]}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Magnetic className="mt-9 max-sm:w-full"><Link href="/track" className="btn btn-on-navy">Track My Vehicle</Link></Magnetic>
          </div>
          <div data-scene="photo" className="overflow-hidden rounded-lg">
            <Image
              src="/images/diagnostics.jpg" alt="Technician reading an engine signal on a diagnostic tablet under an open bonnet"
              width={1600} height={1200} sizes="(min-width: 1024px) 57rem, 100vw" quality={70}
              className="aspect-[4/3] w-full object-cover object-[88%_50%] lg:aspect-[4/5]"
            />
          </div>
        </div>
      </section>

      <section id="visit" aria-labelledby="visit-title" className="wrap grid gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24">
        <div data-scene="photo" className="overflow-hidden rounded-lg max-lg:order-2">
          <Image
            src="/images/engine-repair.jpg" alt="Two people working by hand on a car engine"
            width={1600} height={1200} sizes="(min-width: 1024px) 38rem, 100vw" quality={70}
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
        <div className="self-center">
          <h2 id="visit-title" className="text-3xl sm:text-5xl">Find the workshop at FKMP</h2>
          <dl className="mt-8 space-y-6 text-lg">
            <div>
              <dt className="text-base text-muted">Address</dt>
              <dd className="mt-1">{site.address.map((line) => <span key={line} className="block">{line}</span>)}</dd>
            </div>
            <div>
              <dt className="text-base text-muted">Opening hours</dt>
              <dd className="mt-1">{site.hours}</dd>
            </div>
            <div>
              <dt className="text-base text-muted">Weekends</dt>
              <dd className="mt-1">Closed</dd>
            </div>
          </dl>
          <a href={site.mapUrl} target="_blank" rel="noreferrer" className="btn btn-secondary mt-8 max-sm:w-full">
            Open the faculty in Google Maps
          </a>
        </div>
      </section>
    </>
  );
}
