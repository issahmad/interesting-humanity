import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BoilFilters, boil, popStyle } from "./motion";
import { OutroHero } from "./OutroHero";
import {
  type Card,
  type CardId,
  type OutroProps,
  type Platform,
  cardsFor,
  fitFontSize,
  footerFor,
  resolveOutroProps,
  tickProgress,
} from "./outroConfig";
import { fonts, offRegister, palette, stroke } from "./theme";

// Same torn banner shape as the Facebook cover (Cover.tsx).
const SWIPE_PATH =
  "M1,3 L20,1.5 L45,2.8 L70,1 L99,2.5 L98.5,10 L99.5,18 L75,19.2 L50,17.8 L25,19.5 L0.8,18 L1.8,10 Z";

const CARD_FILL: Record<CardId, string> = {
  like: palette.sky,
  subscribe: palette.mustard,
  follow: palette.blush,
  share: palette.mustard,
};

// Tilt (deg) and vertical nudge (px) per card position.
const TILT = [-2, 1.5, -1];
const NUDGE = [0, -24, 0];
const CARD_LEFT = [154, 710, 1267];
const CARD_TOP = 330;
const CARD_W = 500;
const CARD_H = 345;

const Icon: React.FC<{ id: CardId }> = ({ id }) => {
  const g = {
    stroke: palette.navy,
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  return (
    <svg viewBox="0 0 40 40" width={140} height={140}>
      {id === "like" ? (
        <g {...g}>
          <rect x={4} y={17} width={9} height={18} rx={2} fill={palette.teal} />
          <path
            d="M15 19 L22 5 C27 5 28 10 26 15 L35 15 C38 15 38 20 36 22 C38 24 37 28 35 29 C36 32 33 34 31 34 L15 34 Z"
            fill={palette.blush}
          />
        </g>
      ) : null}
      {id === "subscribe" ? (
        <g {...g}>
          <path
            d="M20 5 C11 5 9 14 9 21 L5 29 L35 29 L31 21 C31 14 29 5 20 5 Z"
            fill={palette.mustard}
          />
          <path d="M16 32 Q20 38 24 32" fill={palette.tomato} />
        </g>
      ) : null}
      {id === "follow" ? (
        <path
          d="M20 34 C4 22 6 8 15 8 C18 8 20 10 20 12 C20 10 22 8 25 8 C34 8 36 22 20 34 Z"
          fill={palette.tomato}
          {...g}
        />
      ) : null}
      {id === "share" ? (
        <g {...g}>
          <path d="M12 20 L28 11 M12 20 L28 29" fill="none" />
          <circle cx={11} cy={20} r={5} fill={palette.violet} />
          <circle cx={29} cy={10} r={5} fill={palette.mustard} />
          <circle cx={29} cy={30} r={5} fill={palette.teal} />
        </g>
      ) : null}
    </svg>
  );
};

const Tick: React.FC<{ progress: number }> = ({ progress }) => (
  <svg
    viewBox="0 0 40 40"
    style={{ position: "absolute", right: 14, top: 8, width: 110, height: 110 }}
  >
    <path
      d="M6 22 L16 32 L34 8"
      fill="none"
      stroke={palette.teal}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - progress}
    />
  </svg>
);

const CardView: React.FC<{ card: Card; index: number }> = ({ card, index }) => {
  const frame = useCurrentFrame();
  const labelText = card.label.toUpperCase();
  return (
    <div
      style={{
        position: "absolute",
        left: CARD_LEFT[index],
        top: CARD_TOP + NUDGE[index],
        width: CARD_W,
        height: CARD_H,
        rotate: `${TILT[index]}deg`,
        ...popStyle(frame - (6 + index * 6)),
      }}
    >
      {/* off-register fill, then the navy outline on top */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `${offRegister}px ${offRegister}px`,
          borderRadius: 30,
          background: CARD_FILL[card.id],
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 30,
          border: `${stroke.main}px solid ${palette.navy}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          padding: "0 28px",
          textAlign: "center",
        }}
      >
        <Icon id={card.id} />
        <div
          style={{
            fontFamily: fonts.headline,
            fontSize: fitFontSize(labelText, 76, 10),
            lineHeight: 1,
            color: palette.navy,
          }}
        >
          {labelText}
        </div>
        {card.sub ? (
          <div
            style={{
              fontFamily: fonts.hand,
              fontSize: fitFontSize(card.sub, 38, 24),
              lineHeight: 1.1,
              color: palette.navy,
              overflowWrap: "anywhere",
            }}
          >
            {card.sub}
          </div>
        ) : null}
      </div>
      <Tick progress={tickProgress(frame, index)} />
    </div>
  );
};

export const Outro: React.FC<Partial<OutroProps> & { platform: Platform }> = (
  input,
) => {
  const frame = useCurrentFrame();
  const props = resolveOutroProps(input);
  const cards = cardsFor(props);
  const footer = footerFor(props);

  const heroY = interpolate(frame, [10, 32], [420, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bannerText = footer ? footer.banner.toUpperCase() : "";

  return (
    <AbsoluteFill style={{ backgroundColor: palette.cream }}>
      <BoilFilters />
      <div style={{ position: "absolute", inset: 0, ...boil("soft") }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 56,
            textAlign: "center",
            fontFamily: fonts.headline,
            fontSize: 112,
            lineHeight: 1,
            color: palette.navy,
            ...popStyle(frame),
          }}
        >
          {props.headline}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 192,
            textAlign: "center",
            fontFamily: fonts.hand,
            fontSize: fitFontSize(props.tagline, 54, 60),
            lineHeight: 1.1,
            color: palette.navy,
            ...popStyle(frame - 8),
          }}
        >
          {props.tagline}
        </div>

        {cards.map((card, i) => (
          <CardView key={card.id} card={card} index={i} />
        ))}

        {footer ? (
          <>
            <div
              style={{
                position: "absolute",
                left: 461,
                top: 788,
                width: 998,
                height: 150,
                rotate: "1deg",
                ...popStyle(frame - 22),
              }}
            >
              <svg
                viewBox="0 0 100 20"
                preserveAspectRatio="none"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
              >
                <path d={SWIPE_PATH} fill={palette.tomato} />
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 40px",
                  textAlign: "center",
                  fontFamily: fonts.headline,
                  fontSize: fitFontSize(bannerText, 66, 26),
                  lineHeight: 1,
                  color: palette.cream,
                }}
              >
                {bannerText}
              </div>
            </div>
            {footer.youtubeLine ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 960,
                  textAlign: "center",
                  fontFamily: fonts.hand,
                  fontSize: 40,
                  color: palette.navy,
                  ...popStyle(frame - 30),
                }}
              >
                {footer.youtubeLine}
              </div>
            ) : null}
          </>
        ) : null}

        <OutroHero
          style={{
            position: "absolute",
            left: 40,
            bottom: -40,
            width: 230,
            translate: `0 ${heroY}px`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
