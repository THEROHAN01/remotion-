import type React from "react";
import { COLORS } from "../config";
import { EdgeText, FilmFrame } from "./FilmFrame";

const HOLE_W = 22;
const HOLE_H = 16;
const HOLE_GAP = 20;
const SIDE = 64; // film base left/right of the gate (vertical strip, sprockets on the sides)
const END = 46; // film base above/below

// One empty exposure on a vertical strip of 35mm film: solid base, sprocket holes down
// both sides and an empty gate. `light` 0..1 develops a faint warm cream glow inside.
export const EmptyFrame: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly light?: number;
  readonly label?: string;
}> = ({ width, height, light = 0, label = "36 ▸" }) => {
  const total = height + END * 2;
  const holes = Math.floor(total / (HOLE_H + HOLE_GAP));
  const column = (side: "left" | "right") => (
    <div
      style={{
        position: "absolute",
        top: HOLE_GAP / 2,
        [side]: (SIDE - HOLE_W) / 2,
        display: "flex",
        flexDirection: "column",
        gap: HOLE_GAP,
      }}
    >
      {Array.from({ length: holes }).map((_, i) => (
        <div key={i} style={{ width: HOLE_W, height: HOLE_H, borderRadius: 4, backgroundColor: "#050404" }} />
      ))}
    </div>
  );
  return (
    <div
      style={{
        position: "relative",
        width: width + SIDE * 2,
        height: total,
        backgroundColor: "#0e0b0b",
        boxShadow: "0 40px 100px rgba(0,0,0,0.7)",
      }}
    >
      {column("left")}
      {column("right")}
      <div style={{ position: "absolute", left: SIDE, top: END }}>
        <FilmFrame width={width} height={height} glow={light * 0.35}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: light * 0.28,
              background: `radial-gradient(ellipse 65% 55% at 50% 48%, ${COLORS.cream} 0%, ${COLORS.cream}55 40%, transparent 80%)`,
            }}
          />
        </FilmFrame>
      </div>
      <div style={{ position: "absolute", left: SIDE + 4, bottom: 14 }}>
        <EdgeText>{label}</EdgeText>
      </div>
    </div>
  );
};
