import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

// A restrained warm light leak drifting across one edge (a film effect, not a background).
// `from`/`duration` in the parent's frames. Screen-blended, so it only adds light.
export const LightLeak: React.FC<{
  readonly from: number;
  readonly duration: number;
  readonly side: "left" | "right" | "top";
  readonly strength?: number;
}> = ({ from, duration, side, strength = 0.35 }) => {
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
        background: `radial-gradient(ellipse 50% 36% at ${pos}, ${COLORS.cream}99 0%, ${COLORS.red}55 38%, transparent 70%)`,
      }}
    />
  );
};
