import type React from "react";
import { random, useCurrentFrame } from "remotion";
import { COLORS } from "../config";

// The illuminated projection area: a warm, slightly uneven pool of light with
// floating dust inside it. `width`/`height` animate the beam opening up.
export const ProjectorOverlay: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly intensity: number;
  readonly dust?: number;
}> = ({ width, height, intensity, dust = 0 }) => {
  const frame = useCurrentFrame();
  const flicker = 0.94 + random(`beam-${Math.floor(frame / 2)}`) * 0.06;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width,
        height,
        translate: "-50% -50%",
        opacity: intensity * flicker,
        background: `radial-gradient(ellipse 60% 55% at 50% 48%, ${COLORS.cream} 0%, ${COLORS.cream}88 35%, ${COLORS.beige}33 70%, transparent 100%)`,
        boxShadow: `0 0 ${Math.min(120, height / 4)}px ${COLORS.cream}22`,
        overflow: "hidden",
      }}
    >
      {/* dust caught in the beam: 14 motes drifting slowly, fixed seeds */}
      {Array.from({ length: 14 }).map((_, i) => {
        const sx = random(`mote-x-${i}`);
        const sy = random(`mote-y-${i}`);
        const speed = 0.4 + random(`mote-s-${i}`) * 0.8;
        const x = ((sx * 100 + frame * speed * 0.12) % 100 + 100) % 100;
        const y = sy * 100 + Math.sin(frame * 0.03 + i) * 3;
        const s = 2 + random(`mote-r-${i}`) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: s,
              height: s,
              borderRadius: "50%",
              backgroundColor: COLORS.cream,
              opacity: dust * (0.25 + random(`mote-o-${i}`) * 0.5),
              filter: "blur(0.6px)",
            }}
          />
        );
      })}
    </div>
  );
};
