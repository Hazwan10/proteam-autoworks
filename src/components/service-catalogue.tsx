"use client";

import * as m from "motion/react-m";
import Link from "next/link";
import { useState } from "react";
import { formatDuration, formatPrice } from "@/lib/format";
import { PRICES_ARE_SAMPLE } from "@/lib/site";
import type { Service } from "@/lib/types";

const SLIDE = { type: "spring", stiffness: 380, damping: 36 } as const;
const ALL = "All services";

export function ServiceCatalogue({ services }: { services: Service[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);

  const categories = [ALL, ...new Set(services.map((service) => service.category))];
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = services.filter((service) => {
    const text = `${service.name} ${service.description} ${service.category}`.toLowerCase();
    return (category === ALL || service.category === category) && words.every((word) => text.includes(word));
  });

  function reset() {
    setSearch("");
    setCategory(ALL);
  }

  return (
    <div className="mt-8">
      <div className="grid gap-5 lg:grid-cols-[20rem_1fr] lg:items-end lg:gap-10">
        <div>
          <label htmlFor="service-search" className="mb-2 block font-medium">Search services</label>
          <input
            id="service-search" type="search" className="field" placeholder="Try brake, battery or oil"
            value={search} onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.map((name) => (
            <button
              key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}
              className="relative isolate min-h-11 rounded-sm border border-field px-4 text-[15px] font-medium transition-colors hover:border-navy hover:bg-steel aria-pressed:border-navy aria-pressed:text-white"
            >
              {category === name && (
                <m.span layoutId="chosen-category" transition={SLIDE} className="absolute -inset-px -z-10 bg-navy" style={{ borderRadius: 14 }} />
              )}
              {name}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mt-6 text-[15px] text-muted">
        {shown.length === services.length
          ? `${services.length} services`
          : `${shown.length} of ${services.length} services`}
      </p>

      {shown.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {shown.map((service) => (
            <m.li
              key={service.id} layout="position" initial={{ y: 14 }} animate={{ y: 0 }} transition={SLIDE}
              className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 rounded-lg bg-steel p-5 transition-colors hover:bg-line/70 lg:grid-cols-[14rem_1fr_6.5rem_7.5rem_auto] lg:items-center lg:gap-x-8 lg:px-6 lg:py-4"
            >
              <div className="max-lg:col-span-2">
                <h3 className="text-xl font-medium tracking-tight">{service.name}</h3>
                <p className="mt-0.5 text-sm text-muted">{service.category}</p>
              </div>
              <p className="max-w-[60ch] text-pretty max-lg:col-span-2 lg:text-balance">{service.description}</p>
              <p className="max-lg:self-end"><span className="block text-sm text-muted">About</span>{formatDuration(service.duration_minutes)}</p>
              <p className="max-lg:self-end"><span className="block text-sm text-muted">From</span><span className="text-xl font-medium tabular-nums">{formatPrice(service.starting_price)}</span></p>
              <Link
                href={`/book?service=${service.id}`} aria-label={`Book ${service.name}`}
                className="btn btn-secondary min-h-11 px-5 max-lg:col-span-2"
              >
                Book
              </Link>
            </m.li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-lg bg-steel p-6 sm:p-10">
          <p className="text-xl font-medium">No service matches {search ? `“${search}”` : "this filter"}.</p>
          <p className="mt-2">Try a car part such as “tyre”, or book Custom Work and describe the job at drop-off.</p>
          <button type="button" onClick={reset} className="btn btn-secondary mt-5">Show all services</button>
        </div>
      )}

      {PRICES_ARE_SAMPLE && (
        <p className="mt-5 text-[15px] text-muted">
          Prices and durations are sample figures until ProTeam confirms its own.
        </p>
      )}
    </div>
  );
}
