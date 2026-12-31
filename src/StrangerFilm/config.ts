import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";

// Central configuration for "A Stranger in My Notifications".
// Swap photos, retime scenes or change the palette here; scene code reads only from this file.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Scene windows in absolute frames. Each scene also keeps rendering for OVERLAP frames past
// its end, so the next scene can fade in over it.
export const SCENES = {
  opening: { from: 0, duration: 150 },
  ordinaryDay: { from: 150, duration: 180 },
  discovery: { from: 330, duration: 210 },
  conversation: { from: 540, duration: 240 },
  realisation: { from: 780, duration: 240 },
  realityCheck: { from: 1020, duration: 120 },
  toBeContinued: { from: 1140, duration: 120 },
} as const;
export const OVERLAP = 16;
export const TOTAL_FRAMES = 1260;

export const COLORS = {
  black: "#101010",
  charcoal: "#191817",
  cream: "#F2E9D8",
  ivory: "#DED5C5",
  red: "#A84B48",
  brown: "#826B59",
  amber: "#D7A875",
  grey: "#A6A6A6",
  softWhite: "#F5F3EF",
} as const;

// Photos live in public/stranger/photos. Replace the files, or point these at new names.
// `position` is the CSS object-position used to keep the subject in frame when cropping.
export const PHOTOS = {
  hero: { src: "stranger/photos/hero.jpg", position: "50% 35%" },
  portrait: { src: "stranger/photos/portrait.jpg", position: "50% 30%" },
  candid: { src: "stranger/photos/candid.jpg", position: "50% 40%" },
  additional: { src: "stranger/photos/additional.jpg", position: "50% 35%" },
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
  "computer-on": 2.2,
  "impact-soft": 2.5,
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

// Photo grade: warm, slightly desaturated, gentle contrast. Natural skin tones, no reshaping.
export const PHOTO_GRADE =
  "sepia(0.16) saturate(0.86) contrast(1.05) brightness(0.97)";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
