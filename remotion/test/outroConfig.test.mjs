import test from "node:test";
import assert from "node:assert/strict";
import {
  OUTRO_FRAMES,
  cardsFor,
  fitFontSize,
  footerFor,
  normalizeHandle,
  resolveOutroProps,
  tickProgress,
  tickStartFrame,
} from "../src/outroConfig.ts";

const yt = (extra = {}) => resolveOutroProps({ platform: "youtube", ...extra });
const fb = (extra = {}) => resolveOutroProps({ platform: "facebook", ...extra });

test("youtube cards", () => {
  const cards = cardsFor(yt());
  assert.deepEqual(cards.map((c) => c.id), ["like", "subscribe", "follow"]);
  assert.deepEqual(cards.map((c) => c.label), ["Like", "Subscribe", "Follow"]);
  assert.equal(cards[1].sub, "@ItchyMindsShow");
  assert.equal(cards[2].sub, "Facebook: Itchy Minds");
});

test("facebook cards never include subscribe", () => {
  const cards = cardsFor(fb());
  assert.deepEqual(cards.map((c) => c.id), ["like", "follow", "share"]);
  assert.equal(cards[1].sub, "the Itchy Minds page");
  assert.equal(cards[2].sub, "with someone itchy");
  assert.ok(!cards.some((c) => /subscribe/i.test(c.label)));
});

test("defaults", () => {
  const p = yt();
  assert.equal(p.headline, "SCRATCH THE ITCH");
  assert.equal(p.weeklyLine, "A new mind-itch every week");
  assert.equal(OUTRO_FRAMES, 288);
  assert.match(p.youtubeHandle, /^@Itchy/);
  assert.doesNotMatch(p.youtubeHandle, /Ichy/);
});

test("platform-specific tagline", () => {
  assert.notEqual(yt().tagline, fb().tagline);
  assert.equal(yt({ tagline: "custom" }).tagline, "custom");
});

test("unknown platform throws", () => {
  assert.throws(() => resolveOutroProps({ platform: "tiktok" }), /unknown platform/);
});

test("handle without @", () => {
  assert.equal(normalizeHandle("ItchyMindsShow"), "@ItchyMindsShow");
  assert.equal(normalizeHandle("@@x"), "@x");
  assert.equal(normalizeHandle("  "), "");
  const cards = cardsFor(yt({ youtubeHandle: "ItchyMindsShow" }));
  assert.equal(cards[1].sub, "@ItchyMindsShow");
});

test("empty handle", () => {
  assert.equal(footerFor(fb({ youtubeHandle: "" })).youtubeLine, null);
  assert.equal(cardsFor(yt({ youtubeHandle: "" }))[1].sub, undefined);
});

test("footers", () => {
  assert.equal(footerFor(yt()), null);
  const f = footerFor(fb());
  assert.equal(f.banner, "A new mind-itch every week");
  assert.equal(f.youtubeLine, "Also on YouTube: @ItchyMindsShow");
});

test("tick timing and bounds", () => {
  assert.deepEqual([0, 1, 2].map(tickStartFrame), [48, 96, 144]);
  for (const i of [0, 1, 2]) {
    assert.equal(tickProgress(0, i), 0);
    assert.equal(tickProgress(287, i), 1);
  }
  assert.equal(tickProgress(-5, 0), 0);
  assert.equal(tickProgress(10_000, 2), 1);
  const mid = tickProgress(53, 0);
  assert.ok(mid > 0 && mid < 1);
});

test("fitFontSize", () => {
  assert.equal(fitFontSize("short", 100, 20), 100);
  assert.equal(fitFontSize("x".repeat(40), 100, 20), 60);
  assert.equal(fitFontSize("x".repeat(200), 100, 20), 60);
  assert.equal(fitFontSize("x".repeat(25), 100, 20), 80);
});
