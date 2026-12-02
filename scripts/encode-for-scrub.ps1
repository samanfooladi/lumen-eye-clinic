# Encode a clip for scroll-scrubbing (Windows / PowerShell).
# -g 1 = every frame is a keyframe, so setting currentTime is instant.
# Usage: .\scripts\encode-for-scrub.ps1 in.mp4 public\media\scan-scrub
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out
)
ffmpeg -i $In -vf scale=1920:-2 -c:v libx264 -g 1 -crf 23 -pix_fmt yuv420p -movflags +faststart -an "$Out.mp4"
ffmpeg -i $In -vf scale=1920:-2 -c:v libvpx-vp9 -g 1 -crf 34 -b:v 0 -row-mt 1 -an "$Out.webm"
ffmpeg -i $In -frames:v 1 -q:v 3 "$Out-poster.jpg"
