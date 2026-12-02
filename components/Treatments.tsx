"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

type Card = {
  key: string;
  label: string;
  title: string;
  body: string;
  points: string[];
  depth: number;
  art: "lasik" | "cataract" | "lens";
};

const CARDS: Card[] = [
  {
    key: "lasik",
    label: "Refractive",
    title: "LASIK & laser vision correction",
    body: "Bladeless, wavefront-guided treatment for short-sight, long-sight and astigmatism.",
    points: ["All-laser, flap or flapless", "Same-week clarity for most", "Lifetime aftercare plan"],
    depth: 0.6,
    art: "lasik",
  },
  {
    key: "cataract",
    label: "Restorative",
    title: "Cataract surgery",
    body: "A clouded natural lens is gently replaced, restoring brightness, contrast and colour.",
    points: ["Femtosecond-assisted", "Around fifteen minutes per eye", "Same-day discharge"],
    depth: 1.25,
    art: "cataract",
  },
  {
    key: "lens",
    label: "Elective",
    title: "Premium lens implants",
    body: "Multifocal, extended-depth and toric lenses that reduce dependence on reading glasses.",
    points: ["Near, intermediate & far", "Astigmatism correction", "Tailored to your daily life"],
    depth: 0.9,
    art: "lens",
  },
];

function Art({ kind }: { kind: Card["art"] }) {
  if (kind === "lasik")
    return (
      <div className="relative h-full w-full">
        {[100, 78, 58, 40].map((s) => (
          <span
            key={s}
            className="absolute left-1/2 top-1/2 rounded-full border border-ivory/15"
            style={{ width: `${s}%`, aspectRatio: "1", transform: "translate(-50%,-50%)" }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#0b0a09_45%,#3a2d18_100%)]" />
        <span className="absolute left-[8%] right-[8%] top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-gold to-transparent opacity-80" />
      </div>
    );
  if (kind === "cataract")
    return (
      <div className="relative h-full w-full">
        <span className="absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,rgba(243,237,226,0.35),rgba(243,237,226,0.06)_55%,transparent_70%)] blur-[2px]" />
        <span className="absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/40" />
        <span className="absolute left-1/2 top-1/2 aspect-square w-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_60px_10px_rgba(198,162,90,0.15)]" />
      </div>
    );
  return (
    <div className="relative h-full w-full">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 aspect-square rounded-full border border-gold/30"
          style={{
            width: `${78 - i * 6}%`,
            transform: `translate(calc(-50% + ${(i - 1) * 7}%), -50%)`,
            background: `radial-gradient(circle, rgba(198,162,90,${0.04 + i * 0.03}) 0%, transparent 65%)`,
          }}
        />
      ))}
      <span className="absolute left-1/2 top-1/2 aspect-square w-[16%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-1 ring-ivory/20" />
    </div>
  );
}

export default function Treatments() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Parallax depth — disabled entirely under reduced motion.
      mm.add(MQ.anyMotion, () => {
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
          const depth = Number(card.dataset.depth || 1);
          const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
          gsap.fromTo(card, { y: 90 * depth }, { y: -90 * depth, ease: "none", scrollTrigger: st });
          gsap.fromTo(
            card.querySelector("[data-art]"),
            { yPercent: -12 * depth, scale: 1.08 },
            { yPercent: 12 * depth, scale: 1, ease: "none", scrollTrigger: st },
          );
        });

        gsap.fromTo(
          "[data-tr-head] .reveal",
          { y: 0, yPercent: 110 },
          {
            yPercent: 0,
            stagger: 0.12,
            duration: 1.3,
            ease: "expo.out",
            scrollTrigger: { trigger: "[data-tr-head]", start: "top 80%" },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="treatments" aria-label="Treatments" className="relative bg-ink px-6 py-32 md:px-14 md:py-48">
      <div data-tr-head className="mb-20 flex flex-col gap-6 md:mb-28 md:flex-row md:items-end md:justify-between">
        <h2 className="font-serif text-[clamp(2.6rem,6vw,5.5rem)] font-light leading-[0.95] text-ivory">
          <span className="mask block pb-[0.06em]">
            <span className="reveal block">Three ways</span>
          </span>
          <span className="mask block pb-[0.06em]">
            <span className="reveal block italic text-gold-soft">to see again.</span>
          </span>
        </h2>
        <p className="max-w-sm text-[15px] leading-relaxed text-ivory-dim">
          Every treatment begins with the same unhurried assessment. We recommend only what your eyes — and your life —
          genuinely call for.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
        {CARDS.map((c) => (
          <article
            key={c.key}
            data-card
            data-depth={c.depth}
            className="group relative flex flex-col overflow-hidden rounded-[22px] border border-ivory/10 bg-ink-2 will-change-transform"
          >
            <div className="relative aspect-[4/3.4] overflow-hidden border-b border-ivory/10 bg-[radial-gradient(ellipse_at_50%_40%,#1d1913,#0d0c0a_70%)]">
              <div data-art className="absolute inset-[-8%] will-change-transform">
                <Art kind={c.art} />
              </div>
              <span className="absolute left-5 top-5 text-[10px] uppercase tracking-[0.4em] text-gold">{c.label}</span>
            </div>
            <div className="flex flex-1 flex-col p-7 lg:p-9">
              <h3 className="font-serif text-[2rem] font-light leading-[1.05] text-ivory">{c.title}</h3>
              <p className="mt-4 text-[14.5px] leading-relaxed text-ivory-dim">{c.body}</p>
              <ul className="mt-7 space-y-3 border-t border-ivory/10 pt-6">
                {c.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-[13.5px] text-ivory/80">
                    <span className="h-px w-4 bg-gold" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
