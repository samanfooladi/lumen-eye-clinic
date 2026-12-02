"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

const STATS = [
  { value: 20, suffix: "+", label: "Years of refractive & cataract surgery" },
  { value: 18000, suffix: "+", label: "Procedures performed" },
  { value: 98, suffix: "%", label: "Patients who would recommend us" },
  { value: 1, suffix: ":1", label: "Surgeon-led care, start to finish" },
];

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export default function Trust() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.anyMotion, () => {
        gsap.fromTo(
          "[data-fade]",
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: root.current, start: "top 70%" },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: end,
            duration: 2.2,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            onUpdate: () => {
              el.textContent = fmt(obj.v);
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="surgeon" aria-label="Our surgeon" className="relative bg-ink px-6 py-28 md:px-14 md:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        {/* Abstract portrait frame (no imagery of any real person). */}
        <div data-fade className="relative aspect-[4/5] overflow-hidden rounded-[22px] border border-ivory/10 bg-ink-2">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(198,162,90,0.18),transparent_60%)]" />
          <div className="absolute bottom-0 left-1/2 h-[62%] w-[70%] -translate-x-1/2 rounded-t-full bg-gradient-to-b from-[#211c15] to-ink-2" />
          <div className="absolute left-1/2 top-[22%] aspect-square w-[30%] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#2a241b] to-[#16130f]" />
          <span className="absolute bottom-5 left-5 text-[10px] uppercase tracking-[0.4em] text-ivory-dim">
            Lead surgeon
          </span>
        </div>

        <div>
          <p data-fade className="text-[11px] uppercase tracking-[0.42em] text-gold">
            Meet your surgeon
          </p>
          <blockquote
            data-fade
            className="mt-6 font-serif text-[clamp(2rem,3.6vw,3.4rem)] font-light leading-[1.08] text-ivory"
          >
            “The best outcome is the one that fits the life you actually lead.{" "}
            <span className="italic text-gold-soft">I plan every eye as if it were my own.</span>”
          </blockquote>
          <p data-fade className="mt-8 max-w-lg text-[15px] leading-relaxed text-ivory-dim">
            Our lead surgeon is fellowship-trained in cornea and refractive surgery, and personally performs every
            consultation, procedure and follow-up at the clinic. No hand-offs, no conveyor belt.
          </p>
        </div>
      </div>

      <dl className="mx-auto mt-24 grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-ivory/10 bg-ivory/10 md:mt-32 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} data-fade className="flex flex-col justify-between gap-6 bg-ink p-6 md:p-9">
            <dt className="order-2 text-[12.5px] leading-snug text-ivory-dim">{s.label}</dt>
            <dd className="order-1 font-serif text-[clamp(2.6rem,5vw,4.4rem)] font-light leading-none text-ivory">
              <span data-count={s.value}>{fmt(s.value)}</span>
              <span className="text-gold">{s.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mx-auto mt-5 max-w-7xl text-[11px] text-ivory-dim/60">Figures are illustrative for this demo.</p>
    </section>
  );
}
