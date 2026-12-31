import type React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS } from "../config";

type Light = { color: string; x: number; y: number; size: number; opacity: number };
type Mood = { base: string; lights: Light[] };

const C = COLORS;
// The colour story: each environment is a base gradient plus three moving pools of light.
export const MOODS = {
  midnight: {
    base: `linear-gradient(180deg, ${C.midnight} 0%, #120e22 55%, ${C.midnight} 100%)`,
    lights: [
      { color: C.purple, x: 50, y: 48, size: 55, opacity: 0.22 },
      { color: C.violet, x: 20, y: 20, size: 60, opacity: 0.8 },
      { color: C.lavender, x: 80, y: 85, size: 40, opacity: 0.08 },
    ],
  },
  violet: {
    base: `linear-gradient(180deg, #140e26 0%, ${C.violet} 50%, #120c22 100%)`,
    lights: [
      { color: C.purple, x: 30, y: 30, size: 60, opacity: 0.35 },
      { color: C.pink, x: 80, y: 70, size: 50, opacity: 0.22 },
      { color: C.lavender, x: 50, y: 95, size: 50, opacity: 0.12 },
    ],
  },
  match: {
    base: `linear-gradient(160deg, #5a12a8 0%, ${C.purple} 40%, #d63fb8 75%, ${C.pink} 100%)`,
    lights: [
      { color: C.pink, x: 70, y: 30, size: 60, opacity: 0.55 },
      { color: C.lavender, x: 20, y: 75, size: 55, opacity: 0.35 },
      { color: C.yellow, x: 55, y: 50, size: 30, opacity: 0.18 },
    ],
  },
  insta: {
    base: `linear-gradient(180deg, #1a0f33 0%, #3a1767 45%, #6b1f8f 75%, #2a1146 100%)`,
    lights: [
      { color: C.pink, x: 75, y: 25, size: 55, opacity: 0.45 },
      { color: C.lavender, x: 20, y: 60, size: 55, opacity: 0.3 },
      { color: C.purple, x: 50, y: 95, size: 60, opacity: 0.4 },
    ],
  },
  chat: {
    base: `linear-gradient(180deg, #150d29 0%, ${C.violet} 55%, #1d1233 100%)`,
    lights: [
      { color: C.pink, x: 85, y: 35, size: 50, opacity: 0.28 },
      { color: C.purple, x: 15, y: 65, size: 55, opacity: 0.35 },
      { color: C.white, x: 50, y: 10, size: 40, opacity: 0.06 },
    ],
  },
  dusk: {
    base: `linear-gradient(180deg, #1b1230 0%, #3b2552 45%, #6d4a7d 75%, #2a1b3a 100%)`,
    lights: [
      { color: C.lavender, x: 25, y: 25, size: 55, opacity: 0.4 },
      { color: C.pink, x: 80, y: 70, size: 55, opacity: 0.32 },
      { color: C.yellow, x: 60, y: 45, size: 35, opacity: 0.1 },
    ],
  },
  dream: {
    base: `linear-gradient(180deg, #2b1d4a 0%, #7d63c4 40%, #d58fd2 75%, #3b2559 100%)`,
    lights: [
      { color: C.yellow, x: 50, y: 48, size: 45, opacity: 0.35 },
      { color: C.pink, x: 80, y: 75, size: 55, opacity: 0.4 },
      { color: C.lavender, x: 15, y: 25, size: 60, opacity: 0.45 },
    ],
  },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

// Living gradient light: the pools drift slowly on deterministic sine paths.
export const GradientBackground: React.FC<{
  readonly mood: MoodName;
  readonly opacity?: number;
  readonly drift?: number;
}> = ({ mood, opacity = 1, drift = 1 }) => {
  const frame = useCurrentFrame();
  const m: Mood = MOODS[mood];
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ background: m.base }} />
      {m.lights.map((l, i) => {
        const dx = Math.sin(frame * 0.012 + i * 2.1) * 6 * drift;
        const dy = Math.cos(frame * 0.01 + i * 1.3) * 5 * drift;
        return (
          <AbsoluteFill
            key={i}
            style={{
              background: `radial-gradient(circle at ${l.x + dx}% ${l.y + dy}%, ${l.color} 0%, transparent ${l.size}%)`,
              opacity: l.opacity,
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
