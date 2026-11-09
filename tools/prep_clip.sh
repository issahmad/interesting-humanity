#!/usr/bin/env bash
# Prepare an AI image-to-video clip for the engine: crop to exact 16:9, scale to
# 1920x1080 (lanczos, light sharpen), 24 fps, strip the audio track.
#
# Usage: tools/prep_clip.sh [--keep-audio] <raw clip> <videos/NNN-slug/clips/sNNN.mp4>
#   --keep-audio  keep the generated sound effects, normalised to -33 LUFS
#                 (about 10 dB under the narration at -23 LUFS). Default: no audio.
# Keep the raw download in videos/NNN-slug/clips/raw/ (the engine ignores that folder).
set -euo pipefail
keep=0
if [ "${1:-}" = "--keep-audio" ]; then keep=1; shift; fi
[ $# -eq 2 ] || { echo "usage: prep_clip.sh [--keep-audio] <raw clip> <output sNNN.mp4>" >&2; exit 1; }
in="$1"; out="$2"
[ -f "$in" ] || { echo "prep_clip: no such file: $in" >&2; exit 1; }
[ ! -e "$out" ] || { echo "prep_clip: $out exists; remove it first" >&2; exit 1; }
mkdir -p "$(dirname "$out")"
if [ "$keep" = 1 ]; then audio=(-c:a aac -b:a 160k -af "loudnorm=I=-33:TP=-6:LRA=7"); else audio=(-an); fi
ffmpeg -v error -i "$in" "${audio[@]}" \
  -vf "crop='min(iw,ih*16/9)':'min(ih,iw*9/16)',scale=1920:1080:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,fps=24,format=yuv420p" \
  -c:v libx264 -crf 16 -preset slow -movflags +faststart "$out"
ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 "$out"
