"use client";

import { useReducedMotion, useSpring } from "motion/react";
import * as m from "motion/react-m";
import type { PointerEvent, ReactNode } from "react";

const PULL = 0.28;
const SPRING = { stiffness: 260, damping: 18, mass: 0.6 };

/** Pulls the button inside it towards a mouse pointer. Touch and reduced motion leave it still. */
export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const still = useReducedMotion();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  function follow(event: PointerEvent<HTMLSpanElement>) {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * PULL);
    y.set((event.clientY - box.top - box.height / 2) * PULL);
  }

  function release() {
    x.set(0);
    y.set(0);
  }

  return (
    <span className={`inline-flex ${className}`} onPointerMove={follow} onPointerLeave={release}>
      <m.span className="flex w-full *:w-full" style={{ x, y }}>{children}</m.span>
    </span>
  );
}
