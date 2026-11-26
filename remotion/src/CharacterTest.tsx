import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { palette } from "./theme";
import cues from "../public/char/cues.json";
import mouthPos from "../public/char/mouth.json";

// Test-only: the new hoodie character with pose swaps, envelope lip-sync,
// blink, bounce and zoom, over a flat channel-colour set.
export const CHARACTER_TEST_FRAMES = 360; // 15 s at 24 fps

type Pose = { from: number; to: number; pose: string; zoom: number; talk?: boolean };
// seconds -> frames (24 fps). "talk" poses lip-sync between neutral/talk sprites.
const s = (t: number) => Math.round(t * 24);
const poses: Pose[] = [
  { from: s(0), to: s(2.8), pose: "talk", zoom: 1.0, talk: true },
  { from: s(2.8), to: s(5.6), pose: "point", zoom: 1.0 },
  { from: s(5.6), to: s(8.2), pose: "talk", zoom: 1.12, talk: true },
  { from: s(8.2), to: s(10.2), pose: "shocked", zoom: 1.05 },
  { from: s(10.2), to: s(12.4), pose: "think", zoom: 1.0 },
  { from: s(12.4), to: s(15), pose: "explain", zoom: 1.0 },
];

const opts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Rhubarb mouth shape (A-F, X) at a given frame.
type Cue = { start: number; end: number; value: string };
const shapeAt = (frame: number): string => {
  const sec = frame / 24;
  const c = (cues.mouthCues as Cue[]).find((m) => sec >= m.start && sec < m.end);
  return c ? c.value : "X";
};

export const CharacterTest: React.FC = () => {
  const frame = useCurrentFrame();
  const active = poses.find((p) => frame >= p.from && frame < p.to) ?? poses[0];
  const local = frame - active.from;

  // Zoom eases in over the first 10 frames of a pose.
  const zoom = interpolate(local, [0, 10], [1, active.zoom], {
    ...opts,
    easing: Easing.out(Easing.cubic),
  });
  // Quick pop on every pose change.
  const pop = interpolate(local, [0, 4, 9], [0.94, 1.03, 1], opts);

  const shape = shapeAt(frame);
  const speaking = shape !== "X";
  const bounce = speaking ? Math.abs(Math.sin(frame * 0.5)) * 14 : 0;

  // Blink for 3 frames every ~3.5 s while talking-pose, only on a rest mouth.
  const blink = active.talk && shape === "X" && frame % 84 > 80;

  // Talking poses use the calm base sprite; other poses keep their own face
  // but still get the lip-sync mouth patch (heads line up in every pose).
  const sprite = active.talk ? (blink ? "blink" : "base") : active.pose;
  const patch = shape === "X" ? "A" : shape;
  const pos = (mouthPos as Record<string, { x: number; y: number; w: number; h: number }>)[patch];

  // Gentle idle sway so poses never freeze.
  const sway = Math.sin(frame / 14) * 0.6;

  return (
    <AbsoluteFill style={{ background: palette.cream }}>
      <Audio src={staticFile("char/voice.mp3")} />
      {/* Simple set: sky wall, mustard sun disc, teal floor */}
      <AbsoluteFill style={{ background: palette.sky, height: 760 }} />
      <div
        style={{
          position: "absolute",
          left: 1280,
          top: 120,
          width: 360,
          height: 360,
          borderRadius: "50%",
          background: palette.mustard,
          border: `8px solid ${palette.navy}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 760,
          width: "100%",
          height: 320,
          background: palette.teal,
          borderTop: `8px solid ${palette.navy}`,
        }}
      />
      {/* Character: 1400x1536 source scaled so the figure is ~900 px tall */}
      <div
        style={{
          position: "absolute",
          left: 960 - 437,
          bottom: 20 + 60,
          width: 875,
          height: 960,
          transformOrigin: "50% 100%",
          transform: `translateY(${-bounce}px) scale(${zoom * pop}) rotate(${sway}deg)`,
        }}
      >
        <Img
          src={staticFile(`char/${sprite}.png`)}
          style={{ width: "100%", height: "100%" }}
        />
        {active.pose !== "shocked" ? (
          <Img
            src={staticFile(`char/mouth_${patch}.png`)}
            style={{
              position: "absolute",
              left: `${(pos.x / 700) * 100}%`,
              top: `${(pos.y / 768) * 100}%`,
              width: `${(pos.w / 700) * 100}%`,
              height: `${(pos.h / 768) * 100}%`,
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
