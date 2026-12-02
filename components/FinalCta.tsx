"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import LazyVideo from "./LazyVideo";

export default function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const [notice, setNotice] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.anyMotion, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 60%" } })
          .fromTo(".reveal", { y: 0, yPercent: 110 }, { yPercent: 0, stagger: 0.12, duration: 1.4, ease: "expo.out" })
          .fromTo("[data-cta-fade]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.5);
        gsap.fromTo(
          "[data-cta-media]",
          { scale: 1.15 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="book"
      aria-label="Book a private consultation"
      className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-ink px-6 text-center"
    >
      <div data-cta-media className="absolute inset-0 will-change-transform">
        <LazyVideo
          src={{ webm: "/media/cta-loop.webm", mp4: "/media/cta-loop.mp4" }}
          poster="/media/cta-poster.jpg"
          className="h-full w-full object-cover opacity-60 motion-reduce:opacity-40"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,10,9,0.35),#0b0a09_78%)]" />
      </div>

      <div className="relative z-10 flex max-w-4xl flex-col items-center">
        <span className="mb-10 block h-16 w-px bg-gradient-to-b from-transparent to-gold" aria-hidden="true" />
        <h2 className="font-serif text-[clamp(3rem,8.5vw,8rem)] font-light leading-[0.92] text-ivory">
          <span className="mask block pb-[0.08em]">
            <span className="reveal block">Book a private</span>
          </span>
          <span className="mask block pb-[0.08em]">
            <span className="reveal block italic text-gold-soft">consultation.</span>
          </span>
        </h2>
        <p data-cta-fade className="fade mt-8 max-w-md text-[15px] leading-relaxed text-ivory-dim">
          Ninety unhurried minutes. A full diagnostic work-up, an honest recommendation, and no obligation to proceed.
        </p>
        <div data-cta-fade className="fade mt-12 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => setNotice(true)}
            className="group relative inline-flex items-center gap-4 rounded-full border border-gold/70 px-9 py-4 text-[12px] uppercase tracking-[0.32em] text-ivory transition-colors duration-500 hover:bg-gold hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            Request an appointment
            <span className="h-px w-6 bg-current transition-all duration-500 group-hover:w-10" aria-hidden="true" />
          </button>
          <p role="status" aria-live="polite" className="h-5 text-[12px] text-ivory-dim">
            {notice ? "This is a design demo — booking isn’t connected." : ""}
          </p>
        </div>
      </div>

      <footer className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center justify-between gap-2 px-6 pb-24 text-[11px] uppercase tracking-[0.3em] text-ivory-dim/60 md:flex-row md:px-14 md:pb-8">
        <span>Lumen Eye Clinic</span>
        <span>Design concept · Not a real clinic</span>
      </footer>
    </section>
  );
}
