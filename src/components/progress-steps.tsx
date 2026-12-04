"use client";

import * as m from "motion/react-m";
import { STATUSES, type Status } from "@/lib/site";

/** The four repair stages, drawn with the slanted block from the ProTeam logo. */
export function ProgressSteps({ status }: { status: Status }) {
  const current = STATUSES.indexOf(status);
  const fill = status === "Ready for Pickup" ? "bg-green" : "bg-red";
  return (
    <ol className="grid grid-cols-4 gap-1.5 sm:gap-2" aria-label="Repair progress">
      {STATUSES.map((step, index) => (
        <li key={step} aria-current={index === current ? "step" : undefined}>
          <span aria-hidden="true" className="mx-1 block h-5 -skew-x-[17deg] overflow-hidden rounded-xs border border-field bg-white sm:h-7">
            {index <= current && (
              <m.span
                className={`block h-full origin-left transition-colors ${fill}`}
                initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                transition={{ duration: 0.45, delay: index * 0.16, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </span>
          <span className={`mt-2 block text-[13px] leading-tight sm:text-base ${index === current ? "font-semibold" : "text-muted"}`}>
            {step}
            <span className="sr-only">{index < current ? " (done)" : index === current ? " (current)" : " (not started)"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
