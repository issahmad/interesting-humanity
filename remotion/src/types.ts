// Data shapes for one video. A video's timeline.json is written by
// tools/build_timeline.py from transcript.txt, words.json and image_prompts.txt.

export type Zone =
  | "top-left"
  | "top-center"
  | "top-right"
  | "center-left"
  | "center"
  | "center-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

// An exact spot on the image, as percent of the frame (0-100).
export type Point = { x: number; y: number };

export type Dir =
  | "up"
  | "down"
  | "left"
  | "right"
  | "up-left"
  | "up-right"
  | "down-left"
  | "down-right";

export type Swipe = "mustard" | "tomato" | "teal";

// Every overlay may carry `cue`: a phrase from the scene's narration. The
// overlay pops in when that phrase is spoken; without it, shortly after the cut.
export type Overlay =
  | { type: "headline"; text: string; swipe: Swipe; cue?: string }
  | { type: "label"; text: string; at: Zone | Point; cue?: string }
  | {
      type: "arrow";
      to: Zone | Point; // a zone, or an exact point on the image
      from?: Dir; // which side of the target the tail and label sit on
      len?: number; // tail distance in px (default 400)
      label?: string;
      cue?: string;
    }
  | { type: "bubble"; at: Zone; content: string; cue?: string };

// A movable piece of a still (puppet motion). `box` is left, top, right,
// bottom and `pivot` the joint it rotates around, all percent of the image.
export type Part = {
  kind: "head" | "hand";
  box: [number, number, number, number];
  pivot: Point;
  amp?: number; // strength multiplier, default 1
};

// How a scene's still moves. No motion = the default slow drift.
export type Motion =
  | { type: "push"; at: Point; zoom?: number }
  | { type: "pullback"; at: Point; zoom?: number }
  | { type: "shake"; at: Point; cue?: string }
  | { type: "puppet"; parts: Part[]; paper?: string };

export type Scene = {
  id: string; // "s001", matches images/s001.png
  startSec: number;
  endSec: number;
  text: string; // narration spoken in this scene
  image: string | null; // path under the video folder, null until generated
  overlays: Overlay[];
  motion?: Motion;
  // An AI image-to-video clip (clips/sNNN.mp4, prepared with tools/prep_clip.sh).
  // When present it replaces the still; overlays still draw on top.
  clip?: string;
  clipSec?: number;
  clipAudio?: boolean; // the prepared clip kept its sound effects
  enter: "wipe" | "cut"; // how this scene comes in
};

// One spoken word, times from the start of the narration.
export type Word = { text: string; startMs: number; endMs: number };

export type Timeline = {
  title: string;
  durationSec: number;
  audio: string | null; // path under the video folder
  captions?: boolean; // burned-in captions, default off
  scenes: Scene[];
  words: Word[];
};
