import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

// A soft lavender/pink light leak drifting across one edge. `from`/`duration` are in the
// parent's frames. Screen-blended, so it only ever adds light.
export const LightLeak: React.FC<{
  readonly from: number;
  readonly duration: number;
  readonly side: "left" | "right" | "top";
  readonly strength?: number;
  readonly color?: string;
}> = ({ from, duration, side, strength = 0.5, color = COLORS.pink }) => {
  const frame = useCurrentFrame() - from;
  if (frame < 0 || frame > duration) return null;
  const life = interpolate(frame, [0, duration * 0.35, duration * 0.65, duration], [0, 1, 1, 0], {
    ...clamp,
    easing: EASE_IN_OUT,
  });
  const travel = interpolate(frame, [0, duration], [-12, 12], clamp);
  const pos =
    side === "left"
      ? `${-5 + travel * 0.4}% ${40 + travel}%`
      : side === "right"
        ? `${105 - travel * 0.4}% ${55 - travel}%`
        : `${50 + travel * 2}% -8%`;
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        opacity: life * strength,
        pointerEvents: "none",
        background: `radial-gradient(ellipse 55% 40% at ${pos}, ${color}aa 0%, ${COLORS.lavender}55 35%, transparent 70%)`,
      }}
    />
  );
};
