"use client";

import { useSyncExternalStore } from "react";

export type MotionMode = "scrub" | "mobile" | "reduced";

const REDUCE = "(prefers-reduced-motion: reduce)";
const MOBILE = "(max-width: 767.98px)";

function getMode(): MotionMode {
  if (window.matchMedia(REDUCE).matches) return "reduced";
  if (window.matchMedia(MOBILE).matches) return "mobile";
  return "scrub";
}

function subscribe(cb: () => void) {
  const a = window.matchMedia(REDUCE);
  const b = window.matchMedia(MOBILE);
  a.addEventListener("change", cb);
  b.addEventListener("change", cb);
  return () => {
    a.removeEventListener("change", cb);
    b.removeEventListener("change", cb);
  };
}

/** Returns null during SSR / first hydration pass, then the live mode. */
export function useMotionMode(): MotionMode | null {
  return useSyncExternalStore<MotionMode | null>(subscribe, getMode, () => null);
}
