#!/usr/bin/env sh
# Encode a clip for scroll-scrubbing.
#
# WHY: scrubbing sets video.currentTime on every scroll frame. With a normal
# GOP the decoder must decode from the previous keyframe each time → stutter.
# `-g 1` makes EVERY frame a keyframe (all-intra), so any seek is instant.
# Trade-off: files are larger, so keep scrub clips short (4–8 s) and silent.
#
#   -vf scale=1920:-2   1920 wide, height auto (kept even for yuv420p)
#   -c:v libx264        broadest support
#   -g 1                keyframe on every frame (the important bit)
#   -crf 23             quality; raise to 26–28 to shrink files
#   -an                 drop audio (videos are muted anyway)
#
# Usage: sh scripts/encode-for-scrub.sh in.mp4 public/media/scan-scrub
set -e
IN="${1:?input file}"
OUT="${2:?output path without extension}"

# MP4 / H.264 (the command from the brief, plus faststart + yuv420p for web)
ffmpeg -i "$IN" -vf scale=1920:-2 -c:v libx264 -g 1 -crf 23 -pix_fmt yuv420p -movflags +faststart -an "$OUT.mp4"

# WebM / VP9 equivalent (all-intra as well)
ffmpeg -i "$IN" -vf scale=1920:-2 -c:v libvpx-vp9 -g 1 -crf 34 -b:v 0 -row-mt 1 -an "$OUT.webm"

# Poster from the first frame
ffmpeg -i "$IN" -frames:v 1 -q:v 3 "$OUT-poster.jpg"
