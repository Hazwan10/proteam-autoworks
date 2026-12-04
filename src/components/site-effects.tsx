"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import "lenis/dist/lenis.css";

const loadMotion = () => import("@/lib/motion-features").then((file) => file.default);

/** Smooth wheel scrolling and Motion for the public pages. Staff pages scroll normally. */
export function SiteEffects({ children }: { children: ReactNode }) {
  useEffect(() => {
    let stopped = false;
    let stop: (() => void) | undefined;
    import("lenis")
      .then(({ default: Lenis }) => {
        if (stopped) return;
        // Lenis turns its own smoothing off when the visitor asks for reduced motion.
        const lenis = new Lenis({ autoRaf: true, stopInertiaOnNavigate: true });

        // Runs before next/link, which would jump to the section while Lenis glides to it.
        function glide(event: MouseEvent) {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href^='/'][href*='#']");
          if (!link || link.pathname !== location.pathname) return;
          const section = document.getElementById(link.hash.slice(1));
          if (!section) return;
          event.preventDefault();
          history.pushState(null, "", link.hash);
          lenis.scrollTo(section);
        }
        document.addEventListener("click", glide, true);

        stop = () => {
          document.removeEventListener("click", glide, true);
          lenis.destroy();
        };
      })
      .catch(() => {
        // Without Lenis the page keeps the browser's own scrolling.
      });
    return () => {
      stopped = true;
      stop?.();
    };
  }, []);

  return (
    <LazyMotion features={loadMotion} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
