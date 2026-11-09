import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { fonts, palette, swipeColor } from "./theme";
import type { Swipe } from "./types";

// Static YouTube thumbnail: a generated background plus stacked headline lines
// on rough highlighter swipes (same look as the in-video Headline).
const SWIPE_PATH =
  "M1,3 L20,1.5 L45,2.8 L70,1 L99,2.5 L98.5,10 L99.5,18 L75,19.2 L50,17.8 L25,19.5 L0.8,18 L1.8,10 Z";

export type ThumbnailProps = {
  image: string; // path under the video folder
  lines: { text: string; swipe: Swipe }[];
  // "left" stacks big lines top-left; "top" centres them across the top strip.
  layout?: "left" | "top" | "right";
  fontSize?: number;
};

export const Thumbnail: React.FC<ThumbnailProps> = ({
  image,
  lines,
  layout = "left",
  fontSize = 146,
}) => (
  <AbsoluteFill style={{ backgroundColor: palette.violet }}>
    <Img
      src={staticFile(image)}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <div
      style={{
        position: "absolute",
        ...(layout === "right"
          ? { right: 50, top: 40, alignItems: "flex-end", gap: 22, rotate: "-2deg", transformOrigin: "right center" }
          : layout === "top"
          ? { left: 0, right: 0, top: 22, alignItems: "center", gap: 18, rotate: "-1.5deg" }
          : { left: 60, top: 150, alignItems: "flex-start", gap: 34, rotate: "-3deg", transformOrigin: "left center" }),
        display: "flex",
        flexDirection: "column",
      }}
    >
      {lines.map((l, i) => (
        <div
          key={i}
          style={{ position: "relative", display: "inline-block", marginLeft: layout === "left" ? i * 18 : 0 }}
        >
          <svg
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              left: -34,
              top: -8,
              width: "calc(100% + 68px)",
              height: "calc(100% + 20px)",
            }}
          >
            <path d={SWIPE_PATH} fill={swipeColor[l.swipe]} />
          </svg>
          <div
            style={{
              position: "relative",
              fontFamily: fonts.headline,
              fontSize,
              lineHeight: 1.05,
              color: palette.navy,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {l.text}
          </div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
