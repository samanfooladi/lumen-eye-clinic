"use client";

import { useEffect, useRef, useState, type Ref } from "react";

export type VideoSource = { webm?: string; mp4: string };

type Props = {
  src: VideoSource;
  poster?: string;
  /** "loop": autoplay muted loop while visible. "manual": caller drives currentTime (scrub). "still": never plays. */
  mode?: "loop" | "manual" | "still";
  /** How early to start fetching, as an IntersectionObserver rootMargin. */
  rootMargin?: string;
  className?: string;
  videoRef?: Ref<HTMLVideoElement>;
  onReady?: (v: HTMLVideoElement) => void;
};

/**
 * Video that only attaches its <source> elements once it nears the viewport
 * (IntersectionObserver), then plays/pauses loops depending on visibility.
 * Always muted + playsInline so mobile browsers allow inline autoplay.
 */
export default function LazyVideo({
  src,
  poster,
  mode = "loop",
  rootMargin = "50% 0px",
  className,
  videoRef,
  onReady,
}: Props) {
  const local = useRef<HTMLVideoElement | null>(null);
  const [armed, setArmed] = useState(false);

  // 1) Arm (attach sources) once near the viewport.
  useEffect(() => {
    const el = local.current;
    if (!el || armed || mode === "still") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setArmed(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [armed, mode, rootMargin]);

  // 2) Once sources exist, load; loops play only while on screen.
  useEffect(() => {
    const el = local.current;
    if (!el || !armed) return;
    el.load();

    const handleReady = () => onReady?.(el);
    el.addEventListener("loadedmetadata", handleReady, { once: true });

    if (mode !== "loop") return () => el.removeEventListener("loadedmetadata", handleReady);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.removeEventListener("loadedmetadata", handleReady);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armed, mode]);

  return (
    <video
      ref={(node) => {
        local.current = node;
        if (typeof videoRef === "function") videoRef(node);
        else if (videoRef) (videoRef as React.RefObject<HTMLVideoElement | null>).current = node;
      }}
      className={className}
      poster={poster}
      muted
      playsInline
      loop={mode === "loop"}
      preload={armed ? "auto" : "none"}
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    >
      {armed && src.webm && <source src={src.webm} type="video/webm" />}
      {armed && <source src={src.mp4} type="video/mp4" />}
    </video>
  );
}
