"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";
import { useMotionMode } from "@/lib/use-motion-mode";
import LazyVideo from "./LazyVideo";

const BLOCKS = [
  {
    k: "01",
    title: "Mapped to the micron",
    body: "Over a thousand data points of your cornea are measured before anything is planned. Your eye is the blueprint.",
  },
  {
    k: "02",
    title: "Planned around your life",
    body: "Reading, driving at night, the screen you stare at all day — we design the outcome around how you actually see.",
  },
  {
    k: "03",
    title: "Performed in minutes",
    body: "The procedure itself is brief and gentle. Most patients return to ordinary life within a day or two.",
  },
];

/** Scroll-scrubbed video. Encode the scrub clip all-intra (see scripts/encode-for-scrub.*). */
const SCRUB = { webm: "/media/scan-scrub.webm", mp4: "/media/scan-scrub.mp4" };
/** Short, normally-encoded loop used on mobile where scrubbing is replaced. */
const LOOP = { webm: "/media/scan-loop.webm", mp4: "/media/scan-loop.mp4" };

export default function ScrubSection() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const mode = useMotionMode();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.desktopMotion, () => {
        const blocks = gsap.utils.toArray<HTMLElement>("[data-block]");
        let target = 0;
        let current = 0;

        // Text blocks glide in/out in lockstep with the same scroll progress.
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        blocks.forEach((b, i) => {
          tl.fromTo(b, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.5 }, i * 1.2 + 0.1);
          if (i < blocks.length - 1) tl.to(b, { autoAlpha: 0, y: -70, duration: 0.45 }, i * 1.2 + 0.75);
        });
        tl.fromTo("[data-progress]", { scaleY: 0 }, { scaleY: 1, duration: tl.duration(), ease: "none" }, 0);

        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "+=320%",
          pin: true,
          scrub: 0.6,
          animation: tl,
          onUpdate: (self) => {
            const v = video.current;
            if (v && v.duration) target = self.progress * (v.duration - 0.04);
          },
        });

        // Ease currentTime toward the target on GSAP's ticker; only seek when
        // the decoder is free so we never queue a backlog of seeks.
        const tick = () => {
          const v = video.current;
          if (!v || !v.duration) return;
          current += (target - current) * 0.18;
          if (!v.seeking && Math.abs(v.currentTime - current) > 0.012) v.currentTime = current;
        };
        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          st.kill();
        };
      });

      mm.add(MQ.mobileMotion, () => {
        gsap.utils.toArray<HTMLElement>("[data-block]").forEach((b) => {
          gsap.fromTo(
            b,
            { autoAlpha: 0, y: 40 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
              scrollTrigger: { trigger: b, start: "top 85%", toggleActions: "play none none reverse" },
            },
          );
        });
      });

      return () => mm.revert();
    },
    // No dependencies: the ticker reads video.current lazily, so swapping the
    // <video> (mode change) doesn't require rebuilding the triggers.
    { scope: root },
  );

  const isScrub = mode === "scrub";

  return (
    <section
      ref={root}
      id="precision"
      aria-label="How we plan your treatment"
      className="relative w-full bg-ink md:motion-safe:h-svh md:motion-safe:overflow-hidden"
    >
      {/* Video layer */}
      <div className="relative h-[62svh] w-full overflow-hidden md:motion-safe:absolute md:motion-safe:inset-0 md:motion-safe:h-full">
        {mode && (
          <LazyVideo
            key={mode}
            src={isScrub ? SCRUB : LOOP}
            poster="/media/scan-poster.jpg"
            mode={isScrub ? "manual" : mode === "mobile" ? "loop" : "still"}
            rootMargin="100% 0px"
            videoRef={video}
            className="h-full w-full object-cover opacity-90 md:motion-safe:translate-x-[22%]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent md:via-ink/70" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-ink to-transparent" />
      </div>

      {/* Copy layer */}
      <div className="relative z-10 px-6 pb-24 md:px-14 md:motion-safe:absolute md:motion-safe:inset-0 md:motion-safe:flex md:motion-safe:items-center md:motion-safe:pb-0">
        <div className="flex gap-8 md:gap-12">
          <div className="hidden h-56 w-px origin-top bg-ivory/10 md:motion-safe:block" aria-hidden="true">
            <div data-progress className="h-full w-full origin-top bg-gold" />
          </div>
          <div className="relative md:motion-safe:h-56 md:motion-safe:w-[28rem]">
            <p className="mb-8 text-[11px] uppercase tracking-[0.42em] text-gold md:motion-safe:absolute md:motion-safe:-top-14 md:motion-safe:mb-0">
              The Lumen method
            </p>
            {BLOCKS.map((b) => (
              <article
                key={b.k}
                data-block
                className="scrub-block mb-14 md:motion-safe:absolute md:motion-safe:inset-x-0 md:motion-safe:top-0 md:motion-safe:mb-0"
              >
                <span className="font-serif text-lg italic text-gold-soft">{b.k}</span>
                <h2 className="mt-2 font-serif text-[clamp(2.2rem,4vw,3.6rem)] font-light leading-[1.02] text-ivory">
                  {b.title}
                </h2>
                <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ivory-dim">{b.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
