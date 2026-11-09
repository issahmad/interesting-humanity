import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { boil } from "./motion";
import { palette } from "./theme";
import type { Motion, Part, Point } from "./types";

// Ways to move a still, chosen per scene in overlays.txt (see build_timeline.py).
// Every variant keeps the line boil. Moves are smooth (not on twos).
const opts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Paper colour of the generated backgrounds, used to patch behind puppet parts.
export const PAPER = "#fbf0d4";

const origin = (p: Point) => `${p.x}% ${p.y}%`;

const Cover: React.FC<{ src: string; style?: React.CSSProperties }> = ({
  src,
  style,
}) => (
  <Img
    src={staticFile(src)}
    style={{ width: "100%", height: "100%", objectFit: "cover", ...style }}
  />
);

// Default: slow push-in plus a small pan.
const Drift: React.FC<{ src: string; index: number }> = ({ src, index }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const dirX = index % 2 === 0 ? -1 : 1;
  return (
    <Cover
      src={src}
      style={{
        scale: interpolate(frame, [0, durationInFrames], [1.02, 1.07], opts),
        translate: interpolate(
          frame,
          [0, durationInFrames],
          ["0px 0px", `${dirX * 18}px -6px`],
          opts,
        ),
        ...boil("soft"),
      }}
    />
  );
};

// Eased zoom toward (push) or away from (pullback) a point.
const Zoom: React.FC<{
  src: string;
  at: Point;
  from: number;
  to: number;
  rotateFrom?: number;
}> = ({ src, at, from, to, rotateFrom = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const ease = {
    ...opts,
    easing: from < to ? Easing.inOut(Easing.cubic) : Easing.out(Easing.cubic),
  };
  return (
    <Cover
      src={src}
      style={{
        scale: interpolate(frame, [0, durationInFrames], [from, to], ease),
        rotate: `${interpolate(frame, [0, durationInFrames], [rotateFrom, 0], opts)}deg`,
        transformOrigin: origin(at),
        ...boil("soft"),
      }}
    />
  );
};

// Camera punch and decaying shake on `hitFrame`, plus a slow wobble.
const Shake: React.FC<{ src: string; at: Point; hitFrame: number }> = ({
  src,
  at,
  hitFrame,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const since = frame - hitFrame;
  const decay = since < 0 ? 0 : Math.exp(-since / 5);
  const shakeX = Math.sin(since * 2.3) * 26 * decay;
  const shakeY = Math.cos(since * 3.1) * 16 * decay;
  const punch = since < 0 ? 0 : Math.exp(-since / 6) * 0.1;
  const drift = interpolate(frame, [0, durationInFrames], [1.03, 1.08], opts);
  const freq = 0.006 + Math.sin(frame / 18) * 0.0012;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="alive" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={freq}
            numOctaves={1}
            seed={3}
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale={14}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          scale: drift + punch,
          translate: `${shakeX}px ${shakeY}px`,
          transformOrigin: origin(at),
          filter: "url(#alive)",
        }}
      >
        <Cover src={src} />
      </AbsoluteFill>
    </>
  );
};

// Puppet: lift a part out of the still, move it, and patch paper behind it.
// Regions are percent of the image; the part is feathered at its edges.
const FEATHER = 10; // px
const featherMask: React.CSSProperties = {
  maskImage: `linear-gradient(to right, transparent, #000 ${FEATHER}px, #000 calc(100% - ${FEATHER}px), transparent), linear-gradient(to bottom, transparent, #000 ${FEATHER}px, #000 calc(100% - ${FEATHER}px), transparent)`,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

const PuppetPart: React.FC<{
  src: string;
  part: Part;
  paper: string;
}> = ({ src, part, paper }) => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const [l, tp, r, b] = part.box;
  const w = r - l;
  const h = b - tp;
  // Part-specific motion: the head sways and bobs, the hand dips.
  const amp = part.amp ?? 1;
  const transform =
    part.kind === "head"
      ? `translateY(${Math.sin(t * 4.4) * 3 * amp}px) rotate(${Math.sin(t * 2.2) * 2.6 * amp}deg)`
      : `rotate(${interpolate(Math.sin(t * 3.1), [-1, 1], [-4, 9]) * amp}deg)`;
  // Paper patch sits just inside the box so the part's original is hidden;
  // the bottom stays open where the part joins the body.
  const patch: React.CSSProperties = {
    position: "absolute",
    left: `${l + 1}%`,
    top: `${tp + 1 + 0.012 * h}%`,
    width: `${w - 2}%`,
    height: `${h - 1 - 0.012 * h - 0.1 * h}%`,
    background: paper,
    filter: "blur(6px)",
  };
  return (
    <>
      <div style={patch} />
      <div
        style={{
          position: "absolute",
          left: `${l}%`,
          top: `${tp}%`,
          width: `${w}%`,
          height: `${h}%`,
          overflow: "hidden",
          transformOrigin: `${((part.pivot.x - l) / w) * 100}% ${((part.pivot.y - tp) / h) * 100}%`,
          transform,
          ...featherMask,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            left: `${(-l / w) * 100}%`,
            top: `${(-tp / h) * 100}%`,
            width: `${(100 / w) * 100}%`,
            height: `${(100 / h) * 100}%`,
          }}
        />
      </div>
    </>
  );
};

const Puppet: React.FC<{ src: string; parts: Part[]; paper?: string }> = ({
  src,
  parts,
  paper = PAPER,
}) => (
  <AbsoluteFill style={boil("soft")}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
    {parts.map((p, i) => (
      <PuppetPart key={i} src={src} part={p} paper={paper} />
    ))}
  </AbsoluteFill>
);

export const MotionStill: React.FC<{
  src: string;
  index: number;
  motion?: Motion;
  hitFrame: number; // frame of the shake cue within the scene
}> = ({ src, index, motion, hitFrame }) => (
  <AbsoluteFill style={{ backgroundColor: palette.cream, overflow: "hidden" }}>
    {!motion ? (
      <Drift src={src} index={index} />
    ) : motion.type === "push" ? (
      <Zoom src={src} at={motion.at} from={1} to={motion.zoom ?? 1.5} />
    ) : motion.type === "pullback" ? (
      <Zoom
        src={src}
        at={motion.at}
        from={motion.zoom ?? 1.9}
        to={1}
        rotateFrom={-1.5}
      />
    ) : motion.type === "shake" ? (
      <Shake src={src} at={motion.at} hitFrame={hitFrame} />
    ) : (
      <Puppet src={src} parts={motion.parts} paper={motion.paper} />
    )}
  </AbsoluteFill>
);

// An image-to-video clip as the scene's picture. Muted. The clip is sped up or
// slowed (0.75x to 1.25x) to fit the scene, then holds its last frame if short.
export const ClipStill: React.FC<{
  src: string;
  clipSec: number;
  audio?: boolean;
}> = ({ src, clipSec, audio = false }) => {
  const { durationInFrames, fps } = useVideoConfig();
  const rate = Math.min(1.25, Math.max(0.75, clipSec / (durationInFrames / fps)));
  const playable = Math.min(
    durationInFrames,
    Math.max(1, Math.floor((clipSec * fps) / rate) - 1),
  );
  // Kept sound effects fade in/out over 4-6 frames so scene changes don't click.
  const fade = (f: number) =>
    interpolate(f, [0, 4], [0, 1], opts) *
    interpolate(f, [playable - 6, playable], [1, 0], opts);
  const video = (hold: boolean) => (
    <OffthreadVideo
      src={staticFile(src)}
      muted={!audio || hold}
      volume={fade}
      playbackRate={rate}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: palette.cream, overflow: "hidden" }}>
      <Sequence durationInFrames={playable}>{video(false)}</Sequence>
      {playable < durationInFrames ? (
        <Sequence from={playable}>
          <Freeze frame={playable - 1}>{video(true)}</Freeze>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
