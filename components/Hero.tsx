"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

const LINES = ["See the world", "with quiet", "precision."];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.anyMotion, () => {
        const lines = gsap.utils.toArray<HTMLElement>("[data-line]");
        const [first, ...rest] = lines;

        // Load-in: the eyebrow and first headline line rise out of their masks.
        gsap
          .timeline({ defaults: { ease: "expo.out", duration: 1.6 } })
          .fromTo(".hero-media", { scale: 1.12 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0)
          .fromTo("[data-eyebrow]", { y: 0, yPercent: 110 }, { yPercent: 0 }, 0.3)
          .fromTo(first, { y: 0, yPercent: 110 }, { yPercent: 0 }, 0.45)
          .fromTo("[data-cue]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.2);

        // Scroll: remaining lines reveal through their masks, then the video
        // scales down and dissolves into the (same near-black) next section.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "+=170%",
              pin: true,
              scrub: 1,
            },
          })
          .to("[data-cue]", { autoAlpha: 0, duration: 0.2 }, 0)
          .fromTo(rest, { y: 0, yPercent: 110 }, { yPercent: 0, stagger: 0.28, duration: 0.6, ease: "power2.out" }, 0.05)
          .fromTo("[data-sub]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.55)
          .to(".hero-media", { scale: 0.78, borderRadius: 28, duration: 1, ease: "power2.inOut" }, 1.1)
          .to(".hero-media", { autoAlpha: 0, duration: 0.6, ease: "power1.in" }, 1.5)
          .to("[data-copy]", { autoAlpha: 0, y: -60, duration: 0.6, ease: "power1.in" }, 1.45);
      });

      mm.add(MQ.reduce, () => {
        // Static presentation: everything visible, no autoplaying video.
        gsap.set("[data-line], [data-eyebrow]", { yPercent: 0 });
        gsap.set("[data-sub], [data-cue]", { autoAlpha: 1 });
        video.current?.pause();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="relative h-svh w-full overflow-hidden bg-ink" aria-label="Introduction">
      <div className="hero-media absolute inset-0 origin-center overflow-hidden will-change-transform">
        {/* Hero video is above the fold → not lazy; poster is preloaded in layout. */}
        <video
          ref={video}
          className="h-full w-full object-cover"
          poster="/poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
        >
          <source src="/hero.webm" type="video/webm" />
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(8,7,6,0.85)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div data-copy className="relative z-10 flex h-full flex-col justify-end px-6 pb-[14vh] md:px-14 md:pb-[16vh]">
        <p className="mask mb-6">
          <span data-eyebrow className="reveal block text-[11px] uppercase tracking-[0.42em] text-gold">
            Lumen Eye Clinic · Private ophthalmology
          </span>
        </p>
        <h1 className="font-serif text-[clamp(3.2rem,9.5vw,9.5rem)] font-light leading-[0.92] tracking-[-0.01em] text-ivory">
          {LINES.map((l, i) => (
            <span key={l} className="mask block pb-[0.08em]">
              <span data-line className={`reveal block ${i === 2 ? "italic text-gold-soft" : ""}`}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        <p data-sub className="fade mt-8 max-w-md text-[15px] leading-relaxed text-ivory-dim">
          Laser vision correction, cataract surgery and premium lens implants — performed with unhurried care in a
          setting designed around you.
        </p>
      </div>

      <div data-cue className="fade absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3">
        <span className="text-[10px] uppercase tracking-[0.4em] text-ivory-dim">Scroll</span>
        <span className="block h-10 w-px overflow-hidden bg-ivory/15">
          <span className="cue-line block h-full w-full bg-gold" />
        </span>
      </div>
    </section>
  );
}
