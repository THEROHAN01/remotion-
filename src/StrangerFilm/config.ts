import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";

// Central configuration for "From a Match to a Notification".
// Swap photos, retime scenes or change the palette here; scene code reads only from this file.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Scene windows in absolute frames. Each scene also keeps rendering for OVERLAP frames past
// its end, so the next scene can fade in over it.
export const SCENES = {
  scroll: { from: 0, duration: 150 },
  match: { from: 150, duration: 180 },
  instagram: { from: 330, duration: 210 },
  conversations: { from: 540, duration: 240 },
  unexpected: { from: 780, duration: 240 },
  realityCheck: { from: 1020, duration: 150 },
  nextChapter: { from: 1170, duration: 180 },
} as const;
export const OVERLAP = 16;
export const TOTAL_FRAMES = 1350;

// "Midnight digital cinema"
export const COLORS = {
  midnight: "#0B0A16",
  violet: "#211638",
  purple: "#9929EA",
  pink: "#FF5FCF",
  lavender: "#B9A2FF",
  yellow: "#FAEB92",
  white: "#F7F1FF",
  slate: "#353047",
  muted: "#A89EC2", // lavender-grey for small UI labels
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
  "phone-wake": 1.2,
  "ui-tick": 0.06,
  scroll: 0.7,
  "card-swoosh": 0.9,
  "match-chime": 2.4,
  "impact-soft": 2.5,
  "app-switch": 1.6,
  "whoosh-soft": 1.1,
  "ig-ping": 1.4,
  "message-pop": 0.25,
  "typing-dots": 0.9,
  keyboard: 1.6,
  click: 0.05,
  "projector-stop": 2.5,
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

// Photo grade: natural colour, a touch of contrast. Lavender/pink light is added as a
// separate soft-light layer in CinematicPhotoFrame, so skin tones stay natural.
export const PHOTO_GRADE = "contrast(1.04) saturate(1.03)";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
