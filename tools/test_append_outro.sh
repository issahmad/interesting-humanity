#!/usr/bin/env bash
# Test for tools/append_outro.sh, using small generated clips (no real project files).
# Usage: bash tools/test_append_outro.sh
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
script="$here/append_outro.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/outro" "$tmp/empty" "$tmp/outro_sfx"

gen() { ffmpeg -v error -y "$@"; }
gen -f lavfi -i "testsrc=size=1920x1080:rate=24:duration=5" -f lavfi -i "sine=frequency=440:duration=5" \
  -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest "$tmp/draft_audio.mp4"
gen -f lavfi -i "testsrc=size=1920x1080:rate=24:duration=5" -c:v libx264 -pix_fmt yuv420p "$tmp/draft_silent.mp4"
gen -f lavfi -i "testsrc=size=1280x720:rate=24:duration=5" -c:v libx264 -pix_fmt yuv420p "$tmp/draft_small.mp4"
for p in youtube facebook; do
  gen -f lavfi -i "color=c=0xFFF3DC:size=1920x1080:rate=24:duration=3" -c:v libx264 -pix_fmt yuv420p "$tmp/outro/outro-$p.mp4"
done
# Outro with a sound-effects track: silent for 1 s, a 1 kHz tone from 1 s to 2 s, silent to 3 s.
for p in youtube facebook; do
  cp "$tmp/outro/outro-$p.mp4" "$tmp/outro_sfx/outro-$p.mp4"
  gen -f lavfi -i "sine=frequency=1000:duration=1" -af "adelay=1000:all=1,apad=whole_dur=3" -ar 48000 -ac 2 "$tmp/outro_sfx/outro-$p.wav"
done

fails=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1: $2"; fails=$((fails + 1)); }
probe() { ffprobe -v error "$@"; }
dur() { probe -show_entries format=duration -of csv=p=0 "$1"; }
near() { awk -v a="$1" -v b="$2" -v t="$3" 'BEGIN { d = a - b; if (d < 0) d = -d; exit !(d <= t) }'; }
expected_total="$(awk 'BEGIN { printf "%.4f", 5 + 3 - 8/24 }')"

# 1. joins with audio
case1() {
  rm -f "$tmp/final-youtube.mp4"
  OUTRO_DIR="$tmp/outro" bash "$script" "$tmp/draft_audio.mp4" youtube >"$tmp/o1" 2>&1 || { echo "exit non-zero: $(cat "$tmp/o1")"; return 1; }
  local f="$tmp/final-youtube.mp4"
  [ -f "$f" ] || { echo "no output file"; return 1; }
  near "$(dur "$f")" "$expected_total" 0.15 || { echo "duration $(dur "$f") != $expected_total"; return 1; }
  [ "$(probe -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$f")" = "1920,1080,24/1" ] || { echo "bad video geometry"; return 1; }
  local a; a="$(probe -select_streams a -show_entries stream=codec_type -of csv=p=0 "$f")"
  [ "$a" = "audio" ] || { echo "no audio stream"; return 1; }
  local ad; ad="$(probe -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$f")"
  near "$ad" "$(probe -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$f")" 0.15 || { echo "audio duration $ad differs from video"; return 1; }
}
# 2. joins without audio
case2() {
  OUTRO_DIR="$tmp/outro" bash "$script" "$tmp/draft_silent.mp4" facebook >"$tmp/o2" 2>&1 || { echo "exit non-zero: $(cat "$tmp/o2")"; return 1; }
  local f="$tmp/final-facebook.mp4"
  [ -f "$f" ] || { echo "no output file"; return 1; }
  [ -z "$(probe -select_streams a -show_entries stream=codec_type -of csv=p=0 "$f")" ] || { echo "unexpected audio stream"; return 1; }
  near "$(dur "$f")" "$expected_total" 0.15 || { echo "duration $(dur "$f") != $expected_total"; return 1; }
}
# 3. refuses to overwrite
case3() {
  local f="$tmp/final-youtube.mp4" before after
  before="$(stat -f %m "$f" 2>/dev/null || stat -c %Y "$f")"
  if OUTRO_DIR="$tmp/outro" bash "$script" "$tmp/draft_audio.mp4" youtube >"$tmp/o3" 2>&1; then echo "exit 0"; return 1; fi
  grep -q "exists" "$tmp/o3" || { echo "message lacks 'exists': $(cat "$tmp/o3")"; return 1; }
  after="$(stat -f %m "$f" 2>/dev/null || stat -c %Y "$f")"
  [ "$before" = "$after" ] || { echo "file was modified"; return 1; }
}
# 4. rejects wrong size
case4() {
  mkdir -p "$tmp/small" && cp "$tmp/draft_small.mp4" "$tmp/small/"
  if OUTRO_DIR="$tmp/outro" bash "$script" "$tmp/small/draft_small.mp4" facebook >"$tmp/o4" 2>&1; then echo "exit 0"; return 1; fi
  grep -q "1920x1080" "$tmp/o4" || { echo "message lacks '1920x1080': $(cat "$tmp/o4")"; return 1; }
  [ ! -e "$tmp/small/final-facebook.mp4" ] || { echo "output created for wrong size"; return 1; }
}
# 5. rejects bad platform
case5() {
  if OUTRO_DIR="$tmp/outro" bash "$script" "$tmp/draft_audio.mp4" tiktok >"$tmp/o5" 2>&1; then echo "exit 0"; return 1; fi
  grep -q "youtube|facebook" "$tmp/o5" || { echo "message lacks 'youtube|facebook': $(cat "$tmp/o5")"; return 1; }
}
# 6. missing outro clip
case6() {
  mkdir -p "$tmp/six" && cp "$tmp/draft_audio.mp4" "$tmp/six/"
  if OUTRO_DIR="$tmp/empty" bash "$script" "$tmp/six/draft_audio.mp4" youtube >"$tmp/o6" 2>&1; then echo "exit 0"; return 1; fi
  grep -q "render_outro.sh" "$tmp/o6" || { echo "message lacks 'render_outro.sh': $(cat "$tmp/o6")"; return 1; }
}
# mean volume (dB) of the final's audio between $2 and $2+$3 seconds
meanvol() { ffmpeg -nostats -ss "$2" -t "$3" -i "$1" -vn -af volumedetect -f null - 2>&1 | awk '/mean_volume/ { print $5 }'; }
# 7. outro sound effects (outro-<platform>.wav) land at the outro start, after the draft's audio
case7() {
  mkdir -p "$tmp/seven" && cp "$tmp/draft_audio.mp4" "$tmp/seven/"
  OUTRO_DIR="$tmp/outro_sfx" bash "$script" "$tmp/seven/draft_audio.mp4" youtube >"$tmp/o7" 2>&1 || { echo "exit non-zero: $(cat "$tmp/o7")"; return 1; }
  local f="$tmp/seven/final-youtube.mp4" quiet loud
  # draft is 5 s, outro starts at 5 - 1/3 s, so the tone sits at about 5.67-6.67 s; 5.1-5.5 s is before it
  quiet="$(meanvol "$f" 5.1 0.4)"; loud="$(meanvol "$f" 5.8 0.7)"
  awk -v q="$quiet" 'BEGIN { exit !(q < -60) }' || { echo "audio before the sfx is not silent: $quiet dB"; return 1; }
  awk -v l="$loud" 'BEGIN { exit !(l > -30) }' || { echo "sfx tone missing at 5.8-6.5 s: $loud dB"; return 1; }
  near "$(probe -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$f")" "$(probe -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$f")" 0.15 || { echo "audio and video duration differ"; return 1; }
}
# 8. a silent draft still gets the outro sound effects
case8() {
  mkdir -p "$tmp/eight" && cp "$tmp/draft_silent.mp4" "$tmp/eight/"
  OUTRO_DIR="$tmp/outro_sfx" bash "$script" "$tmp/eight/draft_silent.mp4" facebook >"$tmp/o8" 2>&1 || { echo "exit non-zero: $(cat "$tmp/o8")"; return 1; }
  local f="$tmp/eight/final-facebook.mp4" loud
  [ -n "$(probe -select_streams a -show_entries stream=codec_type -of csv=p=0 "$f")" ] || { echo "no audio stream"; return 1; }
  loud="$(meanvol "$f" 5.8 0.7)"
  awk -v l="$loud" 'BEGIN { exit !(l > -30) }' || { echo "sfx tone missing at 5.8-6.5 s: $loud dB"; return 1; }
}

run() {
  local name="$1" fn="$2" msg
  if msg="$($fn 2>&1)"; then pass "$name"; else fail "$name" "$msg"; fi
}
run "joins with audio" case1
run "joins without audio" case2
run "refuses to overwrite" case3
run "rejects wrong size" case4
run "rejects bad platform" case5
run "missing outro clip" case6
run "outro sfx after draft audio" case7
run "outro sfx on a silent draft" case8

[ "$fails" -eq 0 ] || { echo "$fails case(s) failed" >&2; exit 1; }
