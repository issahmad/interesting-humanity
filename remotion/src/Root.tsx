import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { demoTimeline } from "./demo";
import { FPS, HEIGHT, WIDTH } from "./theme";
import type { Timeline } from "./types";
import { Thumbnail } from "./Thumbnail";
import { Cover } from "./Cover";
import { Video } from "./Video";
import { Outro } from "./Outro";
import { OUTRO_FRAMES } from "./outroConfig";
import { MotionTest, MOTION_TEST_FRAMES } from "./MotionTest";
import { CharacterTest, CHARACTER_TEST_FRAMES } from "./CharacterTest";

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
    {/* Facebook cover still (2460x936), see Cover.tsx. */}
    <Composition
      id="Cover"
      component={Cover}
      width={2460}
      height={1386}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{
        image: "cover-bg.jpg",
        bg: "#7352EB",
        imageLeft: 596,
        textLeft: 330,
        textTop: 260,
        imageScale: 0.62,
        imageTop: 260,
        lines: [{ text: "Page name", swipe: "mustard" as const, fontSize: 170 }],
      }}
    />
    {/* End-of-video ask (like/subscribe/follow), one clip per platform:
        pass { platform: "youtube" | "facebook" } with --props (see Outro.tsx). */}
    <Composition
      id="Outro"
      component={Outro}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={OUTRO_FRAMES}
      defaultProps={{ platform: "youtube" as const }}
    />
    {/* Test-only: five still-image motion techniques (see MotionTest.tsx). */}
    <Composition
      id="MotionTest"
      component={MotionTest}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={MOTION_TEST_FRAMES}
    />
    {/* Test-only: new hoodie character, lip-sync + poses (see CharacterTest.tsx). */}
    <Composition
      id="CharacterTest"
      component={CharacterTest}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={CHARACTER_TEST_FRAMES}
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
