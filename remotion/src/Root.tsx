import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { demoTimeline } from "./demo";
import { FPS, HEIGHT, WIDTH } from "./theme";
import type { Timeline } from "./types";
import { Thumbnail } from "./Thumbnail";
import { Video } from "./Video";

const fromTimeline: CalculateMetadataFunction<Timeline> = ({ props }) => ({
  durationInFrames: Math.max(1, Math.ceil(props.durationSec * FPS)),
});

export const RemotionRoot: React.FC = () => (
  <>
    {/* A real video: pass its timeline.json with --props and the video
        folder with --public-dir (see README.md). */}
    <Composition
      id="Video"
      component={Video}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={demoTimeline}
      calculateMetadata={fromTimeline}
    />
    {/* Thumbnail still: pass { image, lines } with --props (see README.md). */}
    <Composition
      id="Thumbnail"
      component={Thumbnail}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{
        image: "thumbnail/thumbnail-bg.jpg",
        lines: [{ text: "Headline", swipe: "mustard" as const }],
      }}
    />
    {/* Test-only: every overlay type on placeholders. */}
    <Composition
      id="OverlayDemo"
      component={Video}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={demoTimeline}
      calculateMetadata={fromTimeline}
    />
  </>
);
