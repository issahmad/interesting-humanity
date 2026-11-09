import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BoilFilters, boil } from "./motion";
import { fonts, palette } from "./theme";

// Test-only: five ways to animate a still inside Remotion. Render with
// --public-dir pointing at a video folder that has images/s001.jpg and s004.jpg.
const SEG = 96; // 4 s at 24 fps
const PAPER = "#fbf0d4"; // sampled from the generated backgrounds
const opts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      bottom: 30,
      fontFamily: fonts.hand,
      fontSize: 44,
      color: palette.navy,
      background: palette.cream,
      padding: "6px 18px",
      borderRadius: 12,
      border: `3px solid ${palette.navy}`,
    }}
  >
    {text}
  </div>
);

const Fill: React.FC<{ src: string; style?: React.CSSProperties }> = ({
  src,
  style,
}) => (
  <Img
    src={staticFile(src)}
    style={{ width: "100%", height: "100%", ...style }}
  />
);

// A. Baseline: the slow drift the engine uses today.
const Baseline: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: palette.cream, overflow: "hidden" }}>
      <Fill
        src="images/s001.jpg"
        style={{
          objectFit: "cover",
          scale: interpolate(f, [0, SEG], [1.02, 1.07], opts),
          translate: interpolate(f, [0, SEG], ["0px 0px", "-18px -6px"], opts),
          ...boil("soft"),
        }}
      />
      <Tag text="A · baseline drift (today)" />
    </AbsoluteFill>
  );
};

// B. Push-in on the point the narration is about.
const FocusPush: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [1, 1.7], {
    ...opts,
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: palette.cream, overflow: "hidden" }}>
      <Fill
        src="images/s001.jpg"
        style={{
          scale: s,
          transformOrigin: "75% 70%",
          ...boil("soft"),
        }}
      />
      <Tag text="B · focus push-in on the button" />
    </AbsoluteFill>
  );
};

// C. Pull-back reveal: start tight on one detail, widen to the whole scene.
const PullBack: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [2.1, 1], {
    ...opts,
    easing: Easing.out(Easing.cubic),
  });
  const rot = interpolate(f, [0, SEG], [-1.5, 0], opts);
  return (
    <AbsoluteFill style={{ background: palette.cream, overflow: "hidden" }}>
      <Fill
        src="images/s001.jpg"
        style={{
          scale: s,
          rotate: `${rot}deg`,
          transformOrigin: "50% 24%",
          ...boil("soft"),
        }}
      />
      <Tag text="C · pull-back reveal from the bulb" />
    </AbsoluteFill>
  );
};

// D. Puppet: lift the head and the reaching hand out of the still and move
// them, patching the paper colour behind. Regions are percent of the image.
const Region: React.FC<{
  src: string;
  box: [number, number, number, number]; // left, top, right, bottom (%)
  origin: string;
  transform: string;
}> = ({ src, box, origin, transform }) => {
  const [l, t, r, b] = box;
  return (
    <AbsoluteFill
      style={{
        clipPath: `inset(${t}% ${100 - r}% ${100 - b}% ${l}%)`,
        transformOrigin: origin,
        transform,
      }}
    >
      <Fill src={src} />
    </AbsoluteFill>
  );
};

const Puppet: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 24;
  const headRot = Math.sin(t * 2.2) * 2.6;
  const headBob = Math.sin(t * 4.4) * 3;
  const handRot = interpolate(Math.sin(t * 3.1), [-1, 1], [-4, 9]);
  const HEAD: [number, number, number, number] = [38.5, 7.5, 58.5, 48];
  const HAND: [number, number, number, number] = [61, 44.5, 72.5, 58.5];
  const patch = (b: [number, number, number, number]) => ({
    position: "absolute" as const,
    left: `${b[0]}%`,
    top: `${b[1]}%`,
    width: `${b[2] - b[0]}%`,
    height: `${b[3] - b[1]}%`,
    background: PAPER,
    filter: "blur(6px)",
  });
  return (
    <AbsoluteFill style={{ background: palette.cream, overflow: "hidden" }}>
      <AbsoluteFill style={boil("soft")}>
        <Fill src="images/s004.jpg" />
        <div style={patch([39.5, 9, 57.5, 44])} />
        <div style={patch([62, 45.5, 71.5, 57])} />
        <Region
          src="images/s004.jpg"
          box={HEAD}
          origin="47.6% 46.9%"
          transform={`translateY(${headBob}px) rotate(${headRot}deg)`}
        />
        <Region
          src="images/s004.jpg"
          box={HAND}
          origin="62% 51.5%"
          transform={`rotate(${handRot}deg)`}
        />
      </AbsoluteFill>
      <Tag text="D · puppet: head sway + hand reach" />
    </AbsoluteFill>
  );
};

// E. Shock hit: camera punch and decaying shake on the cue, plus a slow
// "living" wobble across the whole drawing.
const ShockHit: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hit = Math.round(1.3 * fps);
  const since = f - hit;
  const decay = since < 0 ? 0 : Math.exp(-since / 5);
  const shakeX = Math.sin(since * 2.3) * 26 * decay;
  const shakeY = Math.cos(since * 3.1) * 16 * decay;
  const punch = since < 0 ? 0 : Math.exp(-since / 6) * 0.1;
  const drift = interpolate(f, [0, SEG], [1.03, 1.08], opts);
  const freq = 0.006 + Math.sin(f / 18) * 0.0012;
  return (
    <AbsoluteFill style={{ background: palette.cream, overflow: "hidden" }}>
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
          transformOrigin: "75% 70%",
          filter: "url(#alive)",
        }}
      >
        <Fill src="images/s001.jpg" />
      </AbsoluteFill>
      <Tag text="E · shock hit shake + living wobble" />
    </AbsoluteFill>
  );
};

export const MotionTest: React.FC = () => (
  <AbsoluteFill style={{ background: palette.cream }}>
    <BoilFilters />
    {[Baseline, FocusPush, PullBack, Puppet, ShockHit].map((C, i) => (
      <Sequence key={i} from={i * SEG} durationInFrames={SEG}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const MOTION_TEST_FRAMES = SEG * 5;
