"""Build a video's timeline.json for Remotion.

Usage: python3 -I tools/build_timeline.py videos/001-why-you-cant-stop-checking-your-phone

Reads from the video folder:
  transcript.txt     [MM:SS] lines; one line = one scene (required)
  words.json         word timings from tools/transcribe (required)
  audio/narration.*  the joined narration (for the total length)
  overlays.txt       Stage 3 overlay cues, one "[MM:SS] OVERLAY: ..." line per scene (optional)
  image_prompts.txt  Stage 3 prompts (optional; OVERLAY lines under a prompt still work
                     if overlays.txt is absent)
  images/sNNN.*      one image per scene, numbered from s001 (optional)
  clips/sNNN.mp4     an image-to-video clip for a scene (optional; prepare with
                     tools/prep_clip.sh). It replaces the still for that scene.

Writes timeline.json. Scenes without an image render as a placeholder, so this
can run before any image exists. Safe to re-run after adding images or prompts.

OVERLAY cue grammar (one line under each prompt, cues separated by " | "):
  headline "TEXT" swipe=mustard|tomato|teal
  label "text" at=<zone>   (or at=x,y: exact centre, percent of the frame)
  arrow to=<zone> label="text"
  arrow to=<x,y> from=<dir> len=<px> label="text"
                              to=x,y is an exact spot, percent of the frame (72,40);
                              from= is the side of the target the tail and label sit on
                              (up|down|left|right|up-left|up-right|down-left|down-right);
                              len= is the tail distance in px (default 400)
  bubble at=<zone> content="?"
  cut                         no colour wipe into this scene (it continues the last one)
Motion cues (at most one per scene; none = slow drift). Points are percent of the frame:
  push at=75,70 zoom=1.5      eased zoom in toward a point (default zoom 1.5)
  pullback at=50,24 zoom=1.9  starts tight on a point and widens to the whole scene
  shake at=75,70 cue="..."    camera punch + shake when the phrase is spoken, plus a slow wobble
  puppet head=L,T,R,B@PX,PY hand=L,T,R,B@PX,PY [paper=#fbf0d4]
                              moves a head (sway) and/or a reaching hand (dip) cut out of the
                              still: box = left,top,right,bottom, then @ the joint it turns
                              around. Leave the box on plain background plus the part; the
                              paper colour is patched behind it. Optional amp=1.5 per part:
                              head=...@...:1.5
Any cue may add cue="a phrase from the line" to pop in when that phrase is spoken.
"""

from __future__ import annotations

import json
import re
import shlex
import subprocess
import sys
from pathlib import Path

TAIL_SEC = 1.0  # hold the last frame this long after the narration ends
ZONES = {
    f"{r}-{c}" for r in ("top", "center", "bottom") for c in ("left", "center", "right")
} - {"center-center"} | {"center"}
SWIPES = {"mustard", "tomato", "teal"}
DIRS = {"up", "down", "left", "right", "up-left", "up-right", "down-left", "down-right"}
IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".webp")


def fail(msg: str) -> None:
    sys.exit(f"build_timeline: {msg}")


def audio_duration(video: Path) -> tuple[str | None, float | None]:
    for name in ("narration.wav", "narration.mp3", "narration.m4a"):
        path = video / "audio" / name
        if path.exists():
            out = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                capture_output=True, text=True, check=True,
            )
            return f"audio/{name}", float(out.stdout.strip())
    return None, None


def parse_spot(value: str, where: str):
    """'72,40' -> {'x': 72.0, 'y': 40.0} (percent of the frame); a zone name stays a string."""
    if not re.fullmatch(r"\d+(\.\d+)?,\d+(\.\d+)?", value):
        return value
    x, y = (float(v) for v in value.split(","))
    if not (0 <= x <= 100 and 0 <= y <= 100):
        fail(f"{where}: point {value!r} must be percent 0-100")
    return {"x": x, "y": y}


def parse_point(value: str, where: str) -> dict:
    spot = parse_spot(value, where)
    if not isinstance(spot, dict):
        fail(f"{where}: motion needs an exact point like 75,70, got {value!r}")
    return spot


def parse_part(kind: str, value: str, where: str) -> dict:
    """'38.5,7.5,58.5,48@47.6,46.9' or '...@47.6,46.9:1.5' -> a puppet part."""
    m = re.fullmatch(r"([\d.]+),([\d.]+),([\d.]+),([\d.]+)@([\d.]+,[\d.]+)(?::([\d.]+))?", value)
    if not m:
        fail(f"{where}: {kind}= must look like L,T,R,B@PX,PY (percent), got {value!r}")
    box = [float(m.group(i)) for i in range(1, 5)]
    if not (0 <= box[0] < box[2] <= 100 and 0 <= box[1] < box[3] <= 100):
        fail(f"{where}: {kind} box must be left<right and top<bottom, percent 0-100")
    part = {"kind": kind, "box": box, "pivot": parse_point(m.group(5), where)}
    if m.group(6):
        part["amp"] = float(m.group(6))
    return part


def parse_motion(kind: str, attrs: dict, where: str) -> dict:
    if kind in ("push", "pullback"):
        m = {"type": kind, "at": parse_point(attrs.get("at", "50,50"), where)}
        if "zoom" in attrs:
            m["zoom"] = float(attrs["zoom"])
        return m
    if kind == "shake":
        m = {"type": kind, "at": parse_point(attrs.get("at", "50,50"), where)}
        if "cue" in attrs:
            m["cue"] = attrs["cue"]
        return m
    parts = [parse_part(k, attrs[k], where) for k in ("head", "hand") if k in attrs]
    if not parts:
        fail(f"{where}: puppet needs head=... and/or hand=...")
    m = {"type": "puppet", "parts": parts}
    if "paper" in attrs:
        m["paper"] = attrs["paper"]
    return m


MOTIONS = {"push", "pullback", "shake", "puppet"}


def parse_overlay(line: str, where: str) -> tuple[list[dict], str, dict | None]:
    body = line.split(":", 1)[1].strip()
    if body.lower() in ("", "none"):
        return [], "wipe", None
    overlays, enter, motion = [], "wipe", None
    for cue in body.split(" | "):
        parts = shlex.split(cue.strip())
        if not parts:
            continue
        kind, rest = parts[0].lower(), parts[1:]
        if kind == "cut":
            enter = "cut"
            continue
        text = rest[0] if rest and "=" not in rest[0] else None
        attrs = dict(p.split("=", 1) for p in rest if "=" in p)
        if kind in MOTIONS:
            if motion is not None:
                fail(f"{where}: only one motion cue per scene")
            motion = parse_motion(kind, attrs, where)
            continue
        o: dict = {"type": kind}
        if kind == "headline":
            o.update(text=text or "", swipe=attrs.get("swipe", "mustard"))
            if o["swipe"] not in SWIPES:
                fail(f"{where}: unknown swipe {o['swipe']!r}")
        elif kind == "label":
            o.update(text=text or "", at=parse_spot(attrs.get("at", "center"), where))
        elif kind == "arrow":
            o.update(to=parse_spot(attrs.get("to", "center"), where))
            if "from" in attrs:
                if attrs["from"] not in DIRS:
                    fail(f"{where}: unknown arrow from={attrs['from']!r}")
                o["from"] = attrs["from"]
            if "len" in attrs:
                o["len"] = float(attrs["len"])
            if "label" in attrs:
                o["label"] = attrs["label"]
        elif kind == "bubble":
            o.update(at=attrs.get("at", "top-right"), content=attrs.get("content", text or "?"))
        else:
            fail(f"{where}: unknown overlay {kind!r} in: {cue}")
        for key in ("at", "to"):
            if key in o and not isinstance(o[key], dict) and o[key] not in ZONES:
                fail(f"{where}: unknown zone {o[key]!r}")
        if "cue" in attrs:
            o["cue"] = attrs["cue"]
        overlays.append(o)
    return overlays, enter, motion


def read_overlays_file(video: Path) -> list[tuple[str, list[dict], str, dict | None]] | None:
    path = video / "overlays.txt"
    if not path.exists():
        return None
    entries = []
    for n, raw in enumerate(path.read_text().splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"\[(\d\d:\d\d)\]\s*(OVERLAY:.*)$", line)
        if not m:
            fail(f"overlays.txt line {n} must look like '[MM:SS] OVERLAY: ...': {line[:60]}")
        overlays, enter, motion = parse_overlay(m.group(2), f"overlays [{m.group(1)}]")
        entries.append((m.group(1), overlays, enter, motion))
    return entries


def read_prompts(video: Path) -> list[tuple[str, list[dict], str, dict | None]]:
    from_overlays = read_overlays_file(video)
    if from_overlays is not None:
        return from_overlays
    path = video / "image_prompts.txt"
    if not path.exists() or not path.read_text().strip():
        return []
    entries = []
    for block in re.split(r"\n\s*\n", path.read_text().strip()):
        lines = [ln for ln in block.strip().splitlines() if ln.strip()]
        stamp = re.match(r"\[(\d\d:\d\d)\]", lines[0])
        if not stamp:
            fail(f"image_prompts.txt: entry does not start with [MM:SS]: {lines[0][:60]}")
        overlay_line = next((ln for ln in lines[1:] if ln.startswith("OVERLAY:")), "OVERLAY: none")
        overlays, enter, motion = parse_overlay(overlay_line, f"prompt [{stamp.group(1)}]")
        entries.append((stamp.group(1), overlays, enter, motion))
    return entries


def main() -> None:
    if len(sys.argv) != 2:
        fail("usage: build_timeline.py <video folder>")
    video = Path(sys.argv[1]).resolve()
    lines = [ln.strip() for ln in (video / "transcript.txt").read_text().splitlines() if ln.strip()]
    words = json.loads((video / "words.json").read_text())

    # Each transcript line is a run of script words in order: map it onto words.json.
    scenes, w = [], 0
    for n, line in enumerate(lines, 1):
        m = re.match(r"\[(\d\d:\d\d)\]\s*(.*)", line)
        if not m:
            fail(f"transcript.txt line {n} has no [MM:SS]: {line[:60]}")
        text = m.group(2)
        count = len(text.split())
        if w + count > len(words):
            fail("transcript.txt has more words than words.json; re-run tools/transcribe/align.py")
        scenes.append({"id": f"s{n:03d}", "stamp": m.group(1), "text": text, "startMs": words[w]["startMs"]})
        w += count
    if w != len(words):
        fail(f"transcript.txt has {w} words, words.json {len(words)}; re-run tools/transcribe/align.py")

    audio, audio_sec = audio_duration(video)
    end_sec = (audio_sec if audio_sec else words[-1]["endMs"] / 1000) + TAIL_SEC

    prompts = read_prompts(video)
    if prompts and len(prompts) != len(scenes):
        print(f"warning: {len(prompts)} prompts for {len(scenes)} scenes; overlays matched by order")

    out_scenes, missing = [], 0
    for i, s in enumerate(scenes):
        start = 0.0 if i == 0 else s["startMs"] / 1000
        end = end_sec if i == len(scenes) - 1 else scenes[i + 1]["startMs"] / 1000
        image = next(
            (f"images/{s['id']}{ext}" for ext in IMAGE_EXTS if (video / "images" / f"{s['id']}{ext}").exists()),
            None,
        )
        missing += image is None
        clip = f"clips/{s['id']}.mp4" if (video / "clips" / f"{s['id']}.mp4").exists() else None
        overlays, enter, motion = [], "wipe", None
        if i < len(prompts):
            stamp, overlays, enter, motion = prompts[i]
            if stamp != s["stamp"]:
                print(f"warning: {s['id']} transcript [{s['stamp']}] but prompt [{stamp}]")
        scene = {
            "id": s["id"], "startSec": round(start, 3), "endSec": round(end, 3), "text": s["text"],
            "image": image, "overlays": overlays, "enter": enter,
        }
        if motion:
            scene["motion"] = motion
        if clip:
            probe = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video / clip)],
                capture_output=True, text=True, check=True,
            )
            scene["clip"], scene["clipSec"] = clip, round(float(probe.stdout.strip()), 3)
            audio_probe = subprocess.run(
                ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_type", "-of", "csv=p=0", str(video / clip)],
                capture_output=True, text=True, check=True,
            )
            if audio_probe.stdout.strip():
                scene["clipAudio"] = True
        out_scenes.append(scene)

    title = video.name.split("-", 1)[1].replace("-", " ").capitalize()
    timeline = {
        "title": title,
        "durationSec": round(end_sec, 3),
        "audio": audio,
        "captions": True,
        "scenes": out_scenes,
        "words": [{"text": x["text"].strip(), "startMs": x["startMs"], "endMs": x["endMs"]} for x in words],
    }
    (video / "timeline.json").write_text(json.dumps(timeline, indent=1))
    print(
        f"timeline.json: {len(out_scenes)} scenes, {end_sec:.1f}s, "
        f"{len(out_scenes) - missing} images, {sum('clip' in s for s in out_scenes)} clips, "
        f"{sum(len(s['overlays']) for s in out_scenes)} overlays"
    )


if __name__ == "__main__":
    main()
