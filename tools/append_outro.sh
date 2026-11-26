#!/usr/bin/env bash
# Join the branded outro onto the end of a finished draft with a soft 8-frame crossfade.
#
# Usage: tools/append_outro.sh <draft.mp4> <youtube|facebook>
#   Writes <draft dir>/final-<platform>.mp4 (never overwrites an existing file).
#   The draft must be 1920x1080 at 24 fps. Video is re-encoded (h264 yuv420p, crf 18).
#   If the draft has audio it is kept at its original level and padded with silence
#   to the new length (AAC 192k); a draft without audio gives an output without audio.
#   If brand/outro/outro-<platform>.wav exists (the outro's sound effects, 12 s, already at
#   its mix level) it is laid over the outro, starting where the outro starts; the output
#   then always has audio. The audio inside outro-<platform>.mp4 is ignored.
# Needs brand/outro/outro-<platform>.mp4 (make it with tools/render_outro.sh).
# Env: OUTRO_DIR overrides the folder holding the outro clips (used by the test).
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
outro_dir="${OUTRO_DIR:-$here/../brand/outro}"

[ $# -eq 2 ] || { echo "usage: append_outro.sh <draft.mp4> <youtube|facebook>" >&2; exit 1; }
draft="$1"; platform="$2"
case "$platform" in
  youtube | facebook) ;;
  *) echo "append_outro: platform must be youtube|facebook, got '$platform'" >&2; exit 1 ;;
esac
[ -f "$draft" ] || { echo "append_outro: no such file: $draft" >&2; exit 1; }
outro="$outro_dir/outro-$platform.mp4"
[ -f "$outro" ] || { echo "append_outro: $outro not found; run tools/render_outro.sh first" >&2; exit 1; }
sfx="$outro_dir/outro-$platform.wav"
out="$(cd "$(dirname "$draft")" && pwd)/final-$platform.mp4"
[ ! -e "$out" ] || { echo "append_outro: $out exists; remove it first" >&2; exit 1; }

geometry="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$draft")"
[ "$geometry" = "1920,1080,24/1" ] || {
  echo "append_outro: draft must be 1920x1080 at 24 fps, got '$geometry' (width,height,fps)" >&2
  exit 1
}

# Durations: use the video stream (container duration can include longer audio).
duration_of() {
  local d
  d="$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$1")"
  case "$d" in "" | N/A) d="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")" ;; esac
  echo "$d"
}
draft_dur="$(duration_of "$draft")"
outro_dur="$(duration_of "$outro")"
fade="0.333333"
offset="$(awk -v d="$draft_dur" -v f="$fade" 'BEGIN { printf "%.6f", d - f }')"
total="$(awk -v d="$draft_dur" -v o="$outro_dur" -v f="$fade" 'BEGIN { printf "%.6f", d + o - f }')"

has_audio="$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$draft")"
video_chain="[0:v]fps=24,format=yuv420p,setsar=1[a];[1:v]fps=24,format=yuv420p,setsar=1[b];[a][b]xfade=transition=fade:duration=$fade:offset=$offset[v]"
inputs=(-i "$draft" -i "$outro")
offset_ms="$(awk -v o="$offset" 'BEGIN { printf "%d", o * 1000 + 0.5 }')"
if [ -f "$sfx" ]; then
  inputs+=(-i "$sfx")
  sfx_chain="[2:a]adelay=$offset_ms:all=1"
  if [ -n "$has_audio" ]; then
    filter="$video_chain;[0:a]apad=whole_dur=$total[d];$sfx_chain[s];[d][s]amix=inputs=2:normalize=0:duration=first[aout]"
  else
    filter="$video_chain;$sfx_chain,apad=whole_dur=$total,atrim=end=$total[aout]"
  fi
  maps=(-map "[v]" -map "[aout]" -c:a aac -b:a 192k)
elif [ -n "$has_audio" ]; then
  filter="$video_chain;[0:a]apad=whole_dur=$total[aout]"
  maps=(-map "[v]" -map "[aout]" -c:a aac -b:a 192k)
else
  filter="$video_chain"
  maps=(-map "[v]" -an)
fi

ffmpeg -v error "${inputs[@]}" -filter_complex "$filter" "${maps[@]}" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 24 -movflags +faststart "$out"
echo "$out"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$out"
