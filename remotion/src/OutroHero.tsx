import React from "react";
import { useCurrentFrame } from "remotion";
import { palette } from "./theme";

// The channel hero for the outro: mustard rounded-square head, violet body,
// limbs and mittens, tomato sneakers, navy tapered outlines. One mitten sits
// on the head and scratches (the itch).
const OUTLINE = palette.navy;

export const OutroHero: React.FC<{ style?: React.CSSProperties }> = ({
  style,
}) => {
  const frame = useCurrentFrame();
  // Scratch on twos: the raised arm rocks about the shoulder.
  const rock = Math.sin((Math.floor(frame / 2) * Math.PI) / 2.5) * 5;

  return (
    <svg
      viewBox="0 -8 100 178"
      style={{ overflow: "visible", ...style }}
      aria-label="hero"
    >
      <g
        stroke={OUTLINE}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* legs */}
        <path
          d="M42 102 C38 125 46 138 40 152"
          fill="none"
          stroke={palette.violet}
          strokeWidth={5}
        />
        <path
          d="M58 102 C62 125 54 138 60 152"
          fill="none"
          stroke={palette.violet}
          strokeWidth={5}
        />
        {/* sneakers */}
        <ellipse cx={38} cy={158} rx={13} ry={7} fill={palette.tomato} />
        <ellipse cx={62} cy={158} rx={13} ry={7} fill={palette.tomato} />
        {/* torso */}
        <path
          d="M34 72 C30 84 40 92 38 104 L62 104 C60 92 70 84 66 72 Z"
          fill={palette.violet}
        />
        {/* resting arm */}
        <path
          d="M65 76 C84 84 90 98 82 112"
          fill="none"
          stroke={palette.violet}
          strokeWidth={5}
        />
        <circle cx={81} cy={116} r={6} fill={palette.violet} />
        {/* scratching arm */}
        <g transform={`rotate(${rock} 35 76)`}>
          <path
            d="M35 76 C16 78 10 58 24 40"
            fill="none"
            stroke={palette.violet}
            strokeWidth={5}
          />
          <circle cx={25} cy={36} r={6} fill={palette.violet} />
        </g>
        {/* head */}
        <g transform="rotate(-6 50 36)">
          <rect x={26} y={6} width={48} height={64} rx={15} fill={palette.mustard} />
          <path d="M42 6 L40 -2 M50 6 L50 -3 M58 6 L61 -2" fill="none" />
          <ellipse cx={40} cy={34} rx={6} ry={9} fill="#fff" />
          <ellipse cx={60} cy={34} rx={6} ry={9} fill="#fff" />
          <circle cx={41} cy={36} r={2.6} fill={OUTLINE} />
          <circle cx={61} cy={36} r={2.6} fill={OUTLINE} />
          <path d="M33 21 L46 24 M54 24 L67 21" fill="none" strokeWidth={3.5} />
          <path d="M44 55 Q50 59 56 55" fill="none" />
        </g>
      </g>
    </svg>
  );
};
