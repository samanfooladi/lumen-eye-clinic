"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { lenisStore } from "@/lib/lenis-store";

/**
 * Lenis smooth scroll, driven by GSAP's ticker and feeding ScrollTrigger.
 *   lenis.on('scroll', ScrollTrigger.update)
 *   gsap.ticker.add(t => lenis.raf(t * 1000))
 * Under prefers-reduced-motion, Lenis is not created → native scrolling.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      autoRaf: false,
    });
    lenisStore.set(lenis);

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Media/fonts can shift layout after first paint; re-measure triggers.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisStore.set(null);
    };
  });

  return <>{children}</>;
}
