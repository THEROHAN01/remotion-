import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";

// Central configuration for "From a Match to a Notification" (V3: modern vintage cinema).
// Swap photos, retime scenes or change the palette here; scene code reads only from this file.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Scene windows in absolute frames. Each scene also keeps rendering for OVERLAP frames past
// its end, so the next scene can fade in over it.
export const SCENES = {
  hinge: { from: 0, duration: 150 },
  match: { from: 150, duration: 180 },
  instagram: { from: 330, duration: 210 },
  conversations: { from: 540, duration: 240 },
  photographs: { from: 780, duration: 210 },
  conclusion: { from: 990, duration: 210 },
  ending: { from: 1200, duration: 150 },
} as const;
export const OVERLAP = 16;
export const TOTAL_FRAMES = 1350;

// Restored analogue palette. Solid colours only: black and cream are the foundation,
// burgundy and faded red are occasional accents. No gradient backgrounds.
export const COLORS = {
  ink: "#171313",
  brown: "#302020",
  burgundy: "#713B40",
  red: "#A65B58",
  cream: "#E7D8C0",
  beige: "#B9A88F",
} as const;

// Photos live in public/stranger/photos. Replace the files, or point these at new names.
// `position` is the CSS object-position used to keep the subject in frame when cropping.
// The real photos live in public/stranger/private/, which is git-ignored (this repo is
// public, so personal photos are never committed). Set PHOTO_DIR to "stranger/photos"
// to render with the committed placeholders instead.
const PHOTO_DIR = "stranger/private";
export const PHOTOS = {
  hero: { src: `${PHOTO_DIR}/hero.jpg`, position: "50% 26%" }, // profile card, match circle
  portrait: { src: `${PHOTO_DIR}/portrait.jpg`, position: "50% 34%" }, // the big full-screen print
  candid: { src: `${PHOTO_DIR}/candid.jpg`, position: "52% 28%" }, // polaroid
  additional: { src: `${PHOTO_DIR}/additional.jpg`, position: "56% 18%" }, // polaroid
  walk: { src: `${PHOTO_DIR}/walk.jpg`, position: "68% 30%" },
  mirror: { src: `${PHOTO_DIR}/mirror.jpg`, position: "56% 24%" },
  night: { src: `${PHOTO_DIR}/night.jpg`, position: "50% 22%" },
} as const;
export type PhotoKey = keyof typeof PHOTOS;

export const AUDIO = {
  score: "stranger/music/score.wav",
  sfx: (name: SfxName) => `stranger/sfx/${name}.wav`,
  musicVolume: 0.85,
  sfxVolume: 0.55,
} as const;

// Lengths in seconds (public/stranger/sfx, built by scripts/stranger-audio.py).
export const SFX_LENGTHS = {
  "projector-start": 3.0,
  "projector-loop": 6.0,
  "projector-stop": 2.5,
  "film-reel": 2.0,
  "film-slide": 1.4,
  shutter: 0.32,
  notification: 1.4,
  keyboard: 1.6,
  "typing-dots": 0.9,
  paper: 1.2,
  "page-turn": 0.9,
  "film-burn": 1.8,
  "whoosh-soft": 1.1,
  "impact-soft": 2.5,
  "message-pop": 0.25,
  click: 0.05,
  "card-swoosh": 0.9,
  "match-chime": 2.4,
  scroll: 0.7,
} as const;
export type SfxName = keyof typeof SFX_LENGTHS;

// Motion language: one ease-out for entrances, one ease-in-out for camera moves.
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_IN = Easing.bezier(0.55, 0, 0.75, 0.2);
export const DUR = {
  text: 16,
  ui: 10,
  film: 15,
  pause: 28,
} as const;

export const FONTS = {
  serif: "Cormorant Garamond",
  sans: "Inter",
  hand: "Caveat",
} as const;

loadFont({
  family: FONTS.serif,
  url: staticFile("fonts/CormorantGaramond-Variable.woff2"),
  weight: "300 700",
});
loadFont({
  family: FONTS.serif,
  url: staticFile("fonts/CormorantGaramond-Italic-Variable.woff2"),
  weight: "300 700",
  style: "italic",
});
loadFont({
  family: FONTS.sans,
  url: staticFile("fonts/Inter-Variable.woff2"),
  weight: "100 900",
});
loadFont({
  family: FONTS.hand,
  url: staticFile("fonts/Caveat-Regular.woff2"),
  weight: "400",
});

// Photo grade: natural colour, restored-print contrast, a hair of desaturation.
// No sepia: skin tones stay true.
export const PHOTO_GRADE = "contrast(1.06) saturate(0.94)";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
