import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { findCueMs } from "./cues";
import { ClipStill, MotionStill } from "./motions";
import { Arrow } from "./overlays/Arrow";
import { Bubble } from "./overlays/Bubble";
import { Headline } from "./overlays/Headline";
import { Label } from "./overlays/Label";
import { fonts, palette } from "./theme";
import type { Overlay, Scene, Word } from "./types";

// Default entrance, in frames after the cut, when an overlay has no cue.
const DEFAULT_DELAY: Record<Overlay["type"], number> = {
  headline: 4,
  bubble: 8,
  arrow: 12,
  label: 14,
};

// Stand-in until the scene's image exists: shows the scene id and its line,
// so timing and overlays can be checked before any image is generated.
const Placeholder: React.FC<{ scene: Scene }> = ({ scene }) => (
  <AbsoluteFill
    style={{
      backgroundColor: palette.cream,
      alignItems: "center",
      justifyContent: "center",
      padding: 200,
      textAlign: "center",
      fontFamily: fonts.hand,
      color: palette.navy,
    }}
  >
    <div style={{ fontSize: 40, opacity: 0.55 }}>
      {scene.id} · no image yet
    </div>
    <div style={{ fontSize: 52, marginTop: 24, lineHeight: 1.3 }}>
      {scene.text}
    </div>
  </AbsoluteFill>
);

export const SceneView: React.FC<{
  scene: Scene;
  index: number;
  words: Word[];
}> = ({ scene, index, words }) => {
  const { fps } = useVideoConfig();
  const startMs = scene.startSec * 1000;
  const startFrame = (o: Overlay): number => {
    if (o.cue) {
      const ms = findCueMs(words, o.cue, startMs, scene.endSec * 1000);
      if (ms !== undefined) return Math.round(((ms - startMs) / 1000) * fps);
    }
    return DEFAULT_DELAY[o.type];
  };
  // Frame of the shake motion's hit: its cue phrase, else a quarter in.
  const motion = scene.motion;
  let hitFrame = Math.round((scene.endSec - scene.startSec) * fps * 0.25);
  if (motion?.type === "shake" && motion.cue) {
    const ms = findCueMs(words, motion.cue, startMs, scene.endSec * 1000);
    if (ms !== undefined) hitFrame = Math.round(((ms - startMs) / 1000) * fps);
  }
  return (
    <AbsoluteFill>
      {scene.clip && scene.clipSec ? (
        <ClipStill
          src={scene.clip}
          clipSec={scene.clipSec}
          audio={scene.clipAudio}
        />
      ) : scene.image ? (
        <MotionStill
          src={scene.image}
          index={index}
          motion={motion}
          hitFrame={hitFrame}
        />
      ) : (
        <Placeholder scene={scene} />
      )}
      {scene.overlays.map((o, i) => {
        const start = startFrame(o);
        switch (o.type) {
          case "headline":
            return (
              <Headline key={i} text={o.text} swipe={o.swipe} start={start} />
            );
          case "label":
            return <Label key={i} text={o.text} at={o.at} start={start} />;
          case "arrow":
            return <Arrow
                key={i}
                to={o.to}
                from={o.from}
                len={o.len}
                label={o.label}
                start={start}
              />;
          case "bubble":
            return (
              <Bubble key={i} at={o.at} content={o.content} start={start} />
            );
        }
      })}
    </AbsoluteFill>
  );
};
