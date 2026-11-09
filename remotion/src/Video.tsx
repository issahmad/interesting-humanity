import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./Captions";
import { wordsIn } from "./cues";
import { BoilFilters } from "./motion";
import { SceneView } from "./SceneView";
import { palette } from "./theme";
import type { Timeline } from "./types";

// Soft crossfade between scenes (replaces the old hard colour wipe, which
// flashed). Scenes marked `cut` stay hard cuts.
const FADE_FRAMES = 8;
const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({
  frames,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity = frames
    ? interpolate(frame, [0, frames], [0, 1], {
        extrapolateRight: "clamp",
      })
    : 1;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

// The whole video, driven by a video's timeline.json (passed as props).
// Files (audio, images) resolve against the video folder, which is used as
// Remotion's public dir: see remotion/README.md.
export const Video: React.FC<Timeline> = ({
  scenes,
  words,
  audio,
  captions = false,
}) => {
  const { fps } = useVideoConfig();
  const frameOf = (sec: number) => Math.round(sec * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: palette.cream }}>
      <BoilFilters />
      {scenes.map((scene, i) => {
        const from = frameOf(scene.startSec);
        const duration = Math.max(1, frameOf(scene.endSec) - from);
        const isLast = i === scenes.length - 1;
        const next = scenes[i + 1];
        // Keep this scene underneath while the next one fades in over it.
        const tail = !isLast && next.enter !== "cut" ? FADE_FRAMES : 0;
        return (
          <Sequence
            key={scene.id}
            name={scene.id}
            from={from}
            durationInFrames={duration + tail}
          >
            <FadeIn frames={scene.enter === "cut" || i === 0 ? 0 : FADE_FRAMES}>
              <SceneView scene={scene} index={i} words={words} />
            </FadeIn>
          </Sequence>
        );
      })}
      {captions
        ? scenes.map((scene) => {
            const from = frameOf(scene.startSec);
            const duration = Math.max(1, frameOf(scene.endSec) - from);
            return (
              <Sequence
                key={`cap-${scene.id}`}
                name={`captions ${scene.id}`}
                from={from}
                durationInFrames={duration}
              >
                <Captions
                  text={scene.text}
                  words={wordsIn(
                    words,
                    scene.startSec * 1000,
                    scene.endSec * 1000,
                  )}
                  offsetSec={scene.startSec}
                />
              </Sequence>
            );
          })
        : null}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
