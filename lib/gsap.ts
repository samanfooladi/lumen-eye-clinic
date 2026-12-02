"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  if (process.env.NODE_ENV !== "production") Object.assign(window, { gsap, ScrollTrigger });
}

/**
 * Shared media-query conditions for gsap.matchMedia().
 * - motion:  full experience (desktop scrub + pin + parallax)
 * - mobile:  < 768px, motion allowed → short autoplay loops, no scrubbing
 * - reduce:  prefers-reduced-motion → no scrub, no parallax, no pinning
 */
export const MQ = {
  desktopMotion: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  mobileMotion: "(max-width: 767.98px) and (prefers-reduced-motion: no-preference)",
  anyMotion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export { gsap, ScrollTrigger, useGSAP };
