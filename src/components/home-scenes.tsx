"use client";

import { useEffect } from "react";

/**
 * Scroll scenes for the home page, driven by data-scene attributes in page.tsx.
 * The page is complete without them: if GSAP never loads, nothing is hidden.
 */
export function HomeScenes() {
  useEffect(() => {
    let stopped = false;
    let stop: (() => void) | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (stopped) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();

        media.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.to("[data-scene='hero-photo']", {
            yPercent: 14, ease: "none",
            scrollTrigger: { trigger: "[data-scene='hero']", start: "top top", end: "bottom top", scrub: true },
          });

          // The stage marks fill in order, the way a repair moves through them.
          gsap.from("[data-scene='stage']", {
            scaleX: 0, ease: "none", stagger: 1,
            scrollTrigger: { trigger: "[data-scene='stages']", start: "top 80%", end: "bottom 60%", scrub: 0.4 },
          });

          gsap.utils.toArray<HTMLElement>("[data-scene='photo']").forEach((frame) => {
            const scrollTrigger = { trigger: frame, start: "top bottom", end: "top 35%", scrub: 0.4 };
            gsap.fromTo(frame, { clipPath: "inset(14% 9% 14% 9% round 24px)" },
              { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", scrollTrigger });
            gsap.fromTo(frame.firstElementChild, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger });
          });
        });

        // Filtering the catalogue changes the page height, which moves every scene below it.
        let timer: ReturnType<typeof setTimeout>;
        const resize = new ResizeObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(() => ScrollTrigger.refresh(), 200);
        });
        resize.observe(document.body);

        stop = () => {
          clearTimeout(timer);
          resize.disconnect();
          media.revert();
        };
      })
      .catch(() => {
        // Without GSAP the page is the same, only still.
      });

    return () => {
      stopped = true;
      stop?.();
    };
  }, []);

  return null;
}
