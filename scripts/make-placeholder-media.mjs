// Generates abstract placeholder media so the demo runs without real footage.
// Requires ffmpeg on PATH.  Usage:  npm run media:placeholder
// Replace any file in /public with real footage later (keep the same names).

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PUB = "public";
const MEDIA = join(PUB, "media");
mkdirSync(MEDIA, { recursive: true });
const TMP = mkdtempSync(join(tmpdir(), "lumen-"));

function ff(args, label) {
  process.stdout.write(`• ${label} … `);
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
  if (r.status !== 0) {
    console.error("failed");
    process.exit(r.status ?? 1);
  }
  console.log("done");
}

// --- Encoders -------------------------------------------------------------
// Loops: normal GOP, small, web-optimised.
const loopMp4 = (i, o, w) => ff(
  ["-i", i, "-vf", `scale=${w}:-2`, "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", o],
  o,
);
const loopWebm = (i, o, w) => ff(
  ["-i", i, "-vf", `scale=${w}:-2`, "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-an", o],
  o,
);
// Scrub: every frame a keyframe (-g 1) so seeking to any time is instant.
const scrubMp4 = (i, o) => ff(
  ["-i", i, "-vf", "scale=1920:-2", "-c:v", "libx264", "-g", "1", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", o],
  o,
);
const scrubWebm = (i, o) => ff(
  ["-i", i, "-vf", "scale=1920:-2", "-c:v", "libvpx-vp9", "-g", "1", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-an", o],
  o,
);
const poster = (i, o, t = 1) => ff(["-ss", String(t), "-i", i, "-frames:v", "1", "-q:v", "3", o], o);

// --- Sources ---------------------------------------------------------------
// 1) Hero: slow drifting warm-dark gradients with film grain + vignette.
const heroSrc = join(TMP, "hero.mp4");
ff(
  [
    "-f", "lavfi",
    "-i", "gradients=s=1920x1080:c0=0x0b0a09:c1=0x4a3518:c2=0x15120e:c3=0x6b5228:c4=0x0b0a09:n=5:speed=0.012:d=10:r=30",
    "-vf", "gblur=sigma=30,noise=alls=7:allf=t,vignette=PI/4,format=yuv420p",
    "-c:v", "libx264", "-crf", "16", heroSrc,
  ],
  "hero source",
);

// 2) Iris: a stylised eye whose pupil constricts over 6s and whose fibres turn.
const R = "st(0,hypot(X-W/2,Y-H/2));st(1,atan2(Y-H/2,X-W/2));st(2,130-80*T/6);st(3,290);";
const L =
  "if(lt(ld(0),ld(2)),14," +
  "if(lt(ld(0),ld(3))," +
  "40+70*(0.5+0.5*sin(ld(1)*56+ld(0)*0.05+T*0.35))*(1-(ld(0)-ld(2))/(ld(3)-ld(2)))+40*pow((ld(0)-ld(2))/(ld(3)-ld(2)),2)," +
  "12+90*exp(-pow((ld(0)-ld(3))/12,2))+10*exp(-pow((ld(0)-ld(3)-60)/60,2))))" +
  "+180*exp(-(pow(X-W/2+55,2)+pow(Y-H/2+50,2))/260)";
const iris = join(TMP, "iris.mp4");
ff(
  [
    "-f", "lavfi", "-i", "color=c=black:s=1280x720:r=30:d=6",
    "-vf", `format=gbrp,geq=r='${R}clip(${L},0,255)':g='${R}clip((${L})*0.84,0,255)':b='${R}clip((${L})*0.6,0,255)',gblur=sigma=1.2,noise=alls=5:allf=t,vignette=PI/3.5,format=yuv420p`,
    "-c:v", "libx264", "-crf", "14", iris,
  ],
  "iris source (slow, geq)",
);

// 3) CTA: deeper, cooler drift.
const ctaSrc = join(TMP, "cta.mp4");
ff(
  [
    "-f", "lavfi",
    "-i", "gradients=s=1280x720:c0=0x0b0a09:c1=0x2b2116:c2=0x0b0a09:c3=0x3d2f1a:n=4:speed=0.01:d=8:r=30",
    "-vf", "gblur=sigma=24,noise=alls=6:allf=t,vignette=PI/4,format=yuv420p",
    "-c:v", "libx264", "-crf", "16", ctaSrc,
  ],
  "cta source",
);

// Mobile loop: 3s of the iris, ping-ponged so it loops seamlessly, center crop.
const loopSrc = join(TMP, "loop.mp4");
ff(
  [
    "-i", iris, "-filter_complex",
    "[0:v]trim=0:3,setpts=PTS-STARTPTS,crop=720:720,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]",
    "-map", "[v]", "-c:v", "libx264", "-crf", "16", loopSrc,
  ],
  "mobile loop source",
);

// --- Outputs ---------------------------------------------------------------
loopMp4(heroSrc, join(PUB, "hero.mp4"), 1920);
loopWebm(heroSrc, join(PUB, "hero.webm"), 1920);
poster(heroSrc, join(PUB, "poster.jpg"), 0);

scrubMp4(iris, join(MEDIA, "scan-scrub.mp4"));
scrubWebm(iris, join(MEDIA, "scan-scrub.webm"));
poster(iris, join(MEDIA, "scan-poster.jpg"), 0);

loopMp4(loopSrc, join(MEDIA, "scan-loop.mp4"), 720);
loopWebm(loopSrc, join(MEDIA, "scan-loop.webm"), 720);

loopMp4(ctaSrc, join(MEDIA, "cta-loop.mp4"), 1280);
loopWebm(ctaSrc, join(MEDIA, "cta-loop.webm"), 1280);
poster(ctaSrc, join(MEDIA, "cta-poster.jpg"), 1);

rmSync(TMP, { recursive: true, force: true });
console.log("\nPlaceholder media written to /public and /public/media.");
