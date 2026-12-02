import type Lenis from "lenis";

/** Module-level handle so any component can call scrollTo without prop drilling. */
let instance: Lenis | null = null;

export const lenisStore = {
  set(l: Lenis | null) {
    instance = l;
  },
  get() {
    return instance;
  },
};

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = lenisStore.get();
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
}
