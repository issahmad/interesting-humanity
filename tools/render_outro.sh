#!/usr/bin/env bash
# Render the two outro clips (YouTube and Facebook versions) from the Remotion
# "Outro" composition: 1920x1080, 24 fps, 288 frames (12 s), h264 yuv420p, no audio.
#
# Usage: tools/render_outro.sh
# Output: brand/outro/outro-youtube.mp4, brand/outro/outro-facebook.mp4
# Optional env overrides (defaults live in remotion/src/outroConfig.ts):
#   YOUTUBE_HANDLE        e.g. "@ItchyMindsShow"
#   FACEBOOK_PAGE_NAME    e.g. "Itchy Minds"
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out_dir="$here/../brand/outro"
mkdir -p "$out_dir"
cd "$here/../remotion"

for p in youtube facebook; do
  # Build the props JSON with node so quotes in overrides are escaped properly.
  props="$(P="$p" node -e '
    const o = { platform: process.env.P };
    if (process.env.YOUTUBE_HANDLE) o.youtubeHandle = process.env.YOUTUBE_HANDLE;
    if (process.env.FACEBOOK_PAGE_NAME) o.facebookPageName = process.env.FACEBOOK_PAGE_NAME;
    process.stdout.write(JSON.stringify(o));
  ')"
  out="$out_dir/outro-$p.mp4"
  npx remotion render Outro "$out" --props="$props" --codec=h264 --pixel-format=yuv420p --overwrite
  echo "== $out"
  ffprobe -v error -count_frames -select_streams v:0 \
    -show_entries stream=width,height,r_frame_rate,nb_frames,nb_read_frames,pix_fmt -of default=nw=1 "$out"
done
