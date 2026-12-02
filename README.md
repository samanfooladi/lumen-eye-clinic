# Lumen Eye Clinic — cinematic scroll demo

Next.js (App Router) · TypeScript · Tailwind v4 · GSAP ScrollTrigger · Lenis.

```
npm install
npm run dev            # http://localhost:3000
npm run media:placeholder   # (re)generate abstract placeholder footage with ffmpeg
```

## Structure

| File | What it does |
| --- | --- |
| `components/SmoothScroll.tsx` | Lenis driven by `gsap.ticker` → `lenis.raf`, and `lenis.on('scroll', ScrollTrigger.update)`. Skipped under reduced motion. |
| `components/Hero.tsx` | Full-screen video. Headline lines rise through masks; pinned scroll scales the video down and fades it into section 2. |
| `components/ScrubSection.tsx` | Pinned; `video.currentTime` follows scroll progress (eased on the GSAP ticker, only seeks when not already seeking). Text blocks share the same timeline. |
| `components/Treatments.tsx` | LASIK / cataract / premium lens cards with per-card parallax depth. |
| `components/Trust.tsx` | Surgeon intro (no name, abstract portrait) + stats. |
| `components/FinalCta.tsx` | Full-screen "Book a private consultation". |
| `components/Chrome.tsx` | Header + sticky mobile "Book a consultation" button. |
| `components/LazyVideo.tsx` | IntersectionObserver-armed `<video>` (WebM + MP4, `muted playsInline`); loops pause off-screen. |

## Responsive / accessibility behaviour

| Condition | Behaviour |
| --- | --- |
| ≥ 768px, motion OK | Lenis, pinned hero, scroll-scrubbed video, parallax cards. |
| < 768px, motion OK | Section 2 is not pinned; the scrub clip is swapped for a short autoplay loop (`scan-loop.*`). Sticky booking button appears after the hero. |
| `prefers-reduced-motion: reduce` | No Lenis, no pinning, no scrubbing, no parallax; hero video paused on its poster; section 2 shows a still poster; all text visible. |

## Media

```
public/hero.mp4  public/hero.webm  public/poster.jpg   ← hero (poster is preloaded, high priority)
public/media/scan-scrub.{mp4,webm}  scan-poster.jpg    ← section 2 (desktop scrub, all-intra)
public/media/scan-loop.{mp4,webm}                      ← section 2 (mobile loop, normal GOP)
public/media/cta-loop.{mp4,webm}    cta-poster.jpg     ← final CTA background
```

Everything currently there is generated placeholder art. Drop real footage in with the same names.

### Encoding clips for scrubbing

Scrubbing sets `currentTime` many times per second. With a normal GOP the browser has to
decode forward from the last keyframe on every seek, which stutters. Encode scrub clips
**all-intra** — every frame a keyframe:

```
ffmpeg -i in.mp4 -vf scale=1920:-2 -c:v libx264 -g 1 -crf 23 -an out.mp4
```

- `-g 1` is the important flag (keyframe every frame).
- `scale=1920:-2` keeps the height even. `-an` drops audio.
- Files get big — keep scrub clips short (4–8 s); raise `-crf` to 26–28 to shrink.
- For web, also add `-pix_fmt yuv420p -movflags +faststart`.

Helpers that also produce the VP9 WebM and a poster:

```
sh scripts/encode-for-scrub.sh in.mp4 public/media/scan-scrub
.\scripts\encode-for-scrub.ps1 in.mp4 public\media\scan-scrub
```

Loops (hero, mobile, CTA) should use a **normal** GOP — they only play forward, and all-intra
would just waste bandwidth.
