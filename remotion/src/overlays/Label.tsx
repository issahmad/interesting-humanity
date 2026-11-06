import React from "react";
import { AbsoluteFill } from "remotion";
import { popStyle, useSince } from "../motion";
import { fonts, HEIGHT, palette, WIDTH, zonePoint } from "../theme";
import type { Point, Zone } from "../types";

// Small lowercase handwritten label centred on a zone.
export const Label: React.FC<{
  text: string;
  at: Zone | Point;
  start: number;
}> = ({
  text,
  at,
  start,
}) => {
  const t = useSince(start);
  if (t < 0) return null;
  const p =
    typeof at === "string"
      ? zonePoint(at)
      : { x: (at.x / 100) * WIDTH, y: (at.y / 100) * HEIGHT };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: p.x,
          top: p.y,
          translate: "-50% -50%",
          fontFamily: fonts.hand,
          fontSize: 58,
          color: palette.navy,
          WebkitTextStroke: `12px ${palette.cream}`,
          paintOrder: "stroke fill",
          whiteSpace: "nowrap",
          textTransform: "lowercase",
          ...popStyle(t),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
