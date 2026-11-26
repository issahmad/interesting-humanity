# Itchy Minds outro: design

Status: awaiting approval (2026-11-25). Nothing is built yet.

## Intent and why

Every video should end by asking viewers to like, subscribe/follow and share, so they come back for more "mind-itching" videos. The same video is posted on **YouTube and Facebook**. YouTube can overlay end-screen elements (suggested video, subscribe button) added in Studio; **Facebook has no end screens**, so its outro must carry the whole ask itself and look finished with nothing overlaid. Facebook also autoplays muted, so the ask must read with the sound off.

## Goals

- A hand-drawn outro in the channel's look (palette, Luckiest Guy / Patrick Hand, torn swipe shapes, off-register fills) at 1920x1080, 24 fps, about 12 s.
- Two versions from one composition: `youtube` and `facebook`.
- Rendered once per version and reused on every video; a script appends the right one to each draft.
- Handles and copy come from props, so a rename means re-rendering two short clips, not re-editing videos.

## Non-goals

- No per-video content (no "next video" title); no narration or music in the outro.
- No sound effects in v1 (a soft CC0 pop per tick can come later via the real-sfx skill).
- Not baking YouTube end-screen elements into the render (impossible; they are added in Studio).
- No change to `Video.tsx`, `timeline.json` or the scene engine.

## Anti-goals (failure even if it renders)

- Empty dashed-looking holes on the Facebook version.
- A handle shown with the wrong spelling, or a name that differs between platforms.
- A colour-wipe flash or hard jump into the outro (the channel rule is a soft 8-frame crossfade only).

## Constraints

- Remotion 4.0.541, composition registered in `remotion/src/Root.tsx`; reuse `theme.ts` (palette, fonts, stroke, offRegister, FPS/WIDTH/HEIGHT) and the torn swipe path from `Cover.tsx`.
- Handles: YouTube `@ItchyMindsShow` (checked 2026-11-25: resolves to the channel "Itchy Minds"; the old `@IchyMindsShow` still resolves too, but only the new one is shown). Facebook page: "Itchy Minds".
- Nothing here is committed; follow the repo's existing split (renders and `out/` stay out of git).

## Approaches considered

1. **Separate `Outro` composition, rendered once per platform, joined by script. (Chosen.)** Identical across videos, so no re-render per video and no change to the 450 s render path. Cost: one extra join step.
2. Append the outro inside `Video`. One render, but the outro re-renders with every video, `Video.tsx` gets a special case, and the narration track ends at the last scene.
3. Per-video outro with props. More personal, but rendered per video and a "next video" line is hard to keep current. Reachable later from option 1 via props.

## The design

**Look (picked by the user: option "B, itch checklist").** Cream background. Headline "SCRATCH THE ITCH" and a sub-line. Three tilted cards, each with an icon and a hand-drawn tick that scribbles on in turn (about 2 s, 4 s, 6 s), then everything holds. The hero peeks in from the bottom-left corner. Final frames hold still so the end-screen elements have time to show on YouTube.

**Facebook version.** Cards: Like, Follow ("the Itchy Minds page"), Share ("with someone itchy"). Facebook has no "subscribe", so it is not shown. No empty slots: a tomato torn banner "A NEW MIND-ITCH EVERY WEEK" fills the bottom, with a small "Also on YouTube: @ItchyMindsShow" line under it.

**YouTube version.** Cards: Like, Subscribe, Follow ("Facebook: Itchy Minds"). A small `@ItchyMindsShow` line sits under the Subscribe card. The bottom band is kept clear for one suggested video and the subscribe button, placed in Studio's end-screen editor. YouTube only allows end screens in the last 5 to 20 s of a video, so the 12 s outro sits entirely inside that window. Because the dashed slot boxes in the mockup are guides only, none are drawn in the render.

**Join.** A script (for example `tools/append_outro.sh <draft.mp4> <youtube|facebook>`) appends the matching outro with an 8-frame crossfade from the last scene, re-encoded to match the draft's codec, size and frame rate, and writes `out/final-<platform>.mp4`. The draft's audio fades out on its own; the outro is silent.

**Props.** `platform`, `youtubeHandle`, `facebookPageName`, `headline`, `tagline`, `weeklyLine`. Defaults are the values above.

## Decided by the user

- Look B (itch checklist); two platform versions; YouTube handle `@ItchyMindsShow` after renaming the channel.

## My calls (please check)

- About 12 s long, ticks at roughly 2/4/6 s, held to the end.
- Build approach 1; silent in v1; a simple SVG hero unless the `remotion/public/char/` sprites fit the pose better (builder to check; both are fine).
- Facebook copy: "Like, Follow, Share" plus the YouTube line; YouTube copy: "Like, Subscribe, Follow".
- Output names and the `tools/append_outro.sh` script name.

## Left to the builder

- Exact timings, easing and the tick-scribble animation (SVG path draw-on).
- Hero art choice and pose; icon drawing details.
- Verifying the crossfade and the muted look by rendering stills of both versions and a short test join with the current draft.
