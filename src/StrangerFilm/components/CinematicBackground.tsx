import type React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { clamp, COLORS } from "../config";

// Warm, out-of-focus sunset: layered gradients, a low sun and drifting bokeh.
// `dim` 0..1 lowers its brightness for the end of the realisation scene.
export const CinematicBackground: React.FC<{ readonly dim?: number }> = ({
  dim = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, #1c120e 0%, #3d2219 28%, #7a4a32 55%, #b07a52 72%, #3a2218 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 62% 64%, #ffd9a0cc 0%, ${COLORS.amber}88 12%, ${COLORS.red}44 32%, transparent 58%)`,
          translate: `${interpolate(frame, [0, 240], [10, -14], clamp)}px ${interpolate(frame, [0, 240], [0, 18], clamp)}px`,
        }}
      />
      {Array.from({ length: 12 }).map((_, i) => {
        const r = 40 + random(`bok-r-${i}`) * 110;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${random(`bok-x-${i}`) * 100}%`,
              top: `${20 + random(`bok-y-${i}`) * 70}%`,
              width: r,
              height: r,
              borderRadius: "50%",
              background: `radial-gradient(circle, #ffe2b8 0%, #ffe2b800 70%)`,
              opacity: 0.12 + random(`bok-o-${i}`) * 0.18,
              translate: `${-frame * (0.15 + random(`bok-s-${i}`) * 0.3)}px ${-frame * 0.05}px`,
              filter: "blur(6px)",
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: dim }} />
    </AbsoluteFill>
  );
};
