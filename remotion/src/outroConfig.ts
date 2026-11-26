// Copy, card lists and timing for the Outro. No imports and only erasable
// TypeScript, so Node can run it directly for tests (node --test test/).

export type Platform = "youtube" | "facebook";
export type CardId = "like" | "subscribe" | "follow" | "share";
export type Card = { id: CardId; label: string; sub?: string };

export type OutroProps = {
  platform: Platform;
  youtubeHandle: string;
  facebookPageName: string;
  headline: string;
  tagline: string;
  weeklyLine: string;
};

export const OUTRO_FPS = 24;
export const OUTRO_SECONDS = 12;
export const OUTRO_FRAMES = OUTRO_FPS * OUTRO_SECONDS;

const TICK_DRAW_FRAMES = 10;

const DEFAULT_TAGLINES: Record<Platform, string> = {
  youtube: "three quick things, then your brain gets more",
  facebook: "that was one itch. there are plenty more where it came from.",
};

export const resolveOutroProps = (
  p: Partial<OutroProps> & { platform: Platform },
): OutroProps => {
  if (p.platform !== "youtube" && p.platform !== "facebook") {
    throw new Error(`unknown platform: ${String(p.platform)}`);
  }
  return {
    platform: p.platform,
    youtubeHandle: p.youtubeHandle ?? "@ItchyMindsShow",
    facebookPageName: p.facebookPageName ?? "Itchy Minds",
    headline: p.headline ?? "SCRATCH THE ITCH",
    tagline: p.tagline ?? DEFAULT_TAGLINES[p.platform],
    weeklyLine: p.weeklyLine ?? "A new mind-itch every week",
  };
};

export const normalizeHandle = (h: string): string => {
  const t = h.trim().replace(/^@+/, "");
  return t === "" ? "" : `@${t}`;
};

export const cardsFor = (p: OutroProps): Card[] => {
  const handle = normalizeHandle(p.youtubeHandle);
  if (p.platform === "youtube") {
    return [
      { id: "like", label: "Like" },
      {
        id: "subscribe",
        label: "Subscribe",
        ...(handle ? { sub: handle } : {}),
      },
      { id: "follow", label: "Follow", sub: `Facebook: ${p.facebookPageName}` },
    ];
  }
  return [
    { id: "like", label: "Like" },
    { id: "follow", label: "Follow", sub: `the ${p.facebookPageName} page` },
    { id: "share", label: "Share", sub: "with someone itchy" },
  ];
};

export const footerFor = (
  p: OutroProps,
): { banner: string; youtubeLine: string | null } | null => {
  if (p.platform === "youtube") return null;
  const handle = normalizeHandle(p.youtubeHandle);
  return {
    banner: p.weeklyLine,
    youtubeLine: handle ? `Also on YouTube: ${handle}` : null,
  };
};

export const tickStartFrame = (index: number): number =>
  (2 + 2 * index) * OUTRO_FPS;

export const tickProgress = (frame: number, index: number): number => {
  const t = (frame - tickStartFrame(index)) / TICK_DRAW_FRAMES;
  return Math.min(1, Math.max(0, t));
};

export const fitFontSize = (
  text: string,
  base: number,
  maxChars: number,
): number => {
  if (text.length <= maxChars) return base;
  return Math.max(0.6 * base, (base * maxChars) / text.length);
};
