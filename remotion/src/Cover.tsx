import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { fonts, palette, swipeColor } from "./theme";
import type { Swipe } from "./types";

// Facebook page cover at 3x (2460x936 = 820x312). The art is placed so the
// hero group sits inside the centred 78% safe zone (mobile crops the sides);
// the page name and tagline fill the empty left side.
const SWIPE_PATH =
  "M1,3 L20,1.5 L45,2.8 L70,1 L99,2.5 L98.5,10 L99.5,18 L75,19.2 L50,17.8 L25,19.5 L0.8,18 L1.8,10 Z";

export type CoverProps = {
  image: string;
  bg: string; // flat colour matching the image background
  imageLeft: number; // px offset of the art inside the 2460-wide canvas
  lines: { text: string; swipe: Swipe; fontSize: number }[];
  textLeft: number;
  textTop: number;
  imageScale: number; // art height as a fraction of the canvas height
  imageTop: number;
  guides?: boolean;
};

export const Cover: React.FC<CoverProps> = ({
  image,
  bg,
  imageLeft,
  lines,
  textLeft,
  textTop,
  imageScale,
  imageTop,
  guides = false,
}) => (
  <AbsoluteFill style={{ backgroundColor: bg }}>
    <Img
      src={staticFile(image)}
      style={{
        position: "absolute",
        left: imageLeft,
        top: imageTop,
        height: `${imageScale * 100}%`,
        // Feather every edge so the art melts into the flat background.
        maskImage:
          "linear-gradient(to right, transparent 0, black 140px, black calc(100% - 140px), transparent 100%), linear-gradient(to bottom, transparent 0, black 120px, black calc(100% - 120px), transparent 100%)",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: textLeft,
        top: textTop,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 44,
        rotate: "-2deg",
        transformOrigin: "left center",
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ position: "relative", display: "inline-block" }}>
          <svg
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              left: -48,
              top: -14,
              width: "calc(100% + 96px)",
              height: "calc(100% + 30px)",
            }}
          >
            <path d={SWIPE_PATH} fill={swipeColor[l.swipe]} />
          </svg>
          <div
            style={{
              position: "relative",
              fontFamily: fonts.headline,
              fontSize: l.fontSize,
              lineHeight: 1.05,
              color: palette.navy,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginLeft: i * 40,
            }}
          >
            {l.text}
          </div>
        </div>
      ))}
    </div>
    {guides ? (
      <>
        {/* desktop crop band (820x312 of a 820x462 upload) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 225, height: 936, border: "6px dashed #fff" }} />
        {/* phone: centre 78% shown, profile circle bottom-left */}
        <div style={{ position: "absolute", left: 270, width: 1920, top: 0, bottom: 0, border: "6px dashed #0f0" }} />
        <div style={{ position: "absolute", left: 310, top: 554, width: 860, height: 860, borderRadius: "50%", border: "8px solid #f00" }} />
      </>
    ) : null}
  </AbsoluteFill>
);
