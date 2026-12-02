"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToId } from "@/lib/lenis-store";

/** Top bar + mobile sticky booking button. */
export default function Chrome() {
  const sticky = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = sticky.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = (on: boolean) =>
      reduce
        ? gsap.set(el, { autoAlpha: on ? 1 : 0, y: 0 })
        : gsap.to(el, { autoAlpha: on ? 1 : 0, y: on ? 0 : 24, duration: 0.5, ease: "power3.out", overwrite: true });

    gsap.set(el, { autoAlpha: 0, y: 24 });

    // Visible once the hero is mostly passed, hidden again over the final CTA
    // (which already has its own button). Created after other triggers so the
    // pin spacing of earlier sections is already accounted for.
    let last: boolean | null = null;
    const update = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.6;
      const cta = document.getElementById("book");
      const atCta = cta ? cta.getBoundingClientRect().top < window.innerHeight * 0.8 : false;
      const next = pastHero && !atCta;
      if (next !== last) {
        last = next;
        show(next);
      }
    };
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    update();
    return () => st.kill();
  });

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 mix-blend-difference md:px-14 md:py-7">
        <span className="pointer-events-auto font-serif text-[1.45rem] tracking-[0.02em] text-ivory">
          Lumen <span className="italic text-ivory/70">Eye Clinic</span>
        </span>
        <button
          type="button"
          onClick={() => scrollToId("book")}
          className="pointer-events-auto hidden rounded-full border border-ivory/40 px-6 py-2.5 text-[11px] uppercase tracking-[0.3em] text-ivory transition-colors hover:border-ivory md:inline-flex"
        >
          Book a consultation
        </button>
      </header>

      <div
        ref={sticky}
        className="invisible fixed inset-x-4 bottom-4 z-50 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <button
          type="button"
          onClick={() => scrollToId("book")}
          className="flex w-full items-center justify-center gap-3 rounded-full bg-gold px-6 py-4 text-[12px] font-medium uppercase tracking-[0.28em] text-ink shadow-[0_12px_40px_-8px_rgba(0,0,0,0.7)]"
        >
          Book a consultation
          <span className="h-px w-5 bg-ink" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
