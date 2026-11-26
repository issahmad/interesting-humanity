# Remotion project

Assembles a video from its folder in `videos/NNN-slug/`: the narration, one image per transcript line, and the cues in `overlays.txt` (Stage 3). Everything is drawn in the channel's v2 style (palette, boil on twos, squash-and-stretch pop-ins, 3-frame colour wipes).

## Per video

From the repo root:

```bash
python3 -I tools/build_timeline.py videos/001-why-you-cant-stop-checking-your-phone
```

This writes `timeline.json` (scenes, timings, image paths, overlays, word timings). Re-run it after adding images or editing `image_prompts.txt`. Scenes without an image show a placeholder with their line, so timing can be checked before any image exists.

Then from `remotion/`:

```bash
V=../videos/001-why-you-cant-stop-checking-your-phone
npx remotion studio --props=$V/timeline.json --public-dir=$V
npx remotion render Video out/001/draft.mp4 --props=$V/timeline.json --public-dir=$V
```

`--public-dir` points Remotion at the video folder, so `audio/narration.wav` and `images/s001.png` resolve without copying files.

Final upload version in 4K: add `--scale=2` and write `final-4k.mp4` next to the draft.

## Images

Save each scene's image as `videos/NNN-slug/images/sNNN.png` (`.jpg`/`.webp` also work), numbered like the transcript lines: line 1 is `s001`. 16:9, ideally 1920x1080 or larger. The still gets a slow push-in and a soft line boil.

## Compositions

- `Video`: the real video, driven by `--props`.
- `OverlayDemo`: test only. Every overlay type on placeholders plus `public/test/still.png`.
- `Outro`: the 12 s like / subscribe / follow outro (288 frames), driven by `--props` (`platform`: `youtube` or `facebook`).

## Outro

Render both versions (writes `brand/outro/outro-youtube.mp4` and `outro-facebook.mp4`, git-ignored):

```bash
tools/render_outro.sh
```

Join one onto a finished draft with a soft 8-frame crossfade (writes `final-<platform>.mp4` next to the draft, never overwrites):

```bash
tools/append_outro.sh videos/NNN-slug/out/draft.mp4 youtube
tools/append_outro.sh videos/NNN-slug/out/draft.mp4 facebook
```

### Outro sound effects

`brand/outro/outro-youtube.wav` and `outro-facebook.wav` (12 s, 48 kHz stereo, about -19 LUFS, peak -3.7 / -3.5 dBTP) hold the outro's sound effects. `append_outro.sh` lays the matching WAV over the outro, starting where the outro starts (draft length minus the 8-frame crossfade), on top of the draft's narration tail. The audio inside `outro-<platform>.mp4` is not used, so `render_outro.sh` re-renders never touch the sound. Without a WAV the script behaves as before.

The sounds are interface cues from uisfx (CC0): a pop on the headline and one on each card (the Facebook banner and "Also on YouTube" line get quieter pops), a tick as each check is drawn at 2.08 s and 4.08 s, and a success chime at 6.08 s. The hero slide-up, the tagline and the hold after 6.08 s are silent on purpose (no real recording to use). They were built with the `real-sfx` skill (cue sheet, then `mix.py --target-lufs -19`). If the timings in `src/Outro.tsx` change, the cues must be re-timed and the WAVs rebuilt. Videos already joined need `final-<platform>.mp4` removed first, then `append_outro.sh` run again.

Change the handle or page name without editing code: `YOUTUBE_HANDLE="@ItchyMindsShow" FACEBOOK_PAGE_NAME="Itchy Minds" tools/render_outro.sh`, or pass `youtubeHandle` / `facebookPageName` in `--props` when rendering `Outro` directly. Defaults live in `src/outroConfig.ts`.

The YouTube version leaves the bottom band clear: add the end-screen elements (subscribe, next video) in YouTube Studio over it. Facebook has no end-screen elements, so its version carries the page name and "Also on YouTube" line itself and needs nothing added.

## Code map

| File | What it does |
| --- | --- |
| `src/Video.tsx` | Places each scene at its time, colour wipes at cuts, narration audio |
| `src/SceneView.tsx` | Image (motion + boil) or placeholder, then the overlays |
| `src/motions.tsx` | Still motions chosen per scene by a motion cue: drift (default), `push`, `pullback`, `shake`, `puppet` |
| `src/MotionTest.tsx` | Test only: all five motions side by side (`MotionTest` composition) |
| `src/overlays/` | `Headline` (swipe + caps), `Label`, `Arrow` (looping doodle; zone or exact `to=x,y`), `Bubble` (squircle + 3 dots) |
| `src/motion.tsx` | Boil filter (seed changes every 2 frames), pop-in, draw-on |
| `src/theme.ts` | Palette, fonts, off-register offset, 3x3 overlay zones, 24 fps |
| `src/cues.ts` | `cue="phrase"` lookup in the word timings |
| `src/Captions.tsx` | Optional burned-in captions (`"captions": true` in timeline.json), adapted from the tech-explainer pipeline |

Lint and type-check with `npm run lint`.

Scratch stills and clips go in `out/_scratch/`; `out/` is not committed.
