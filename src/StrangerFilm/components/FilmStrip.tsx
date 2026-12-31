import type React from "react";
import { EdgeText, FilmFrame } from "./FilmFrame";

const HOLE_W = 18;
const HOLE_H = 26;
const HOLE_GAP = 22;
const MARGIN = 54; // film base above and below the frames

// A horizontal strip of 35mm-style film. Positioning (translate/scale/rotate) is done
// by the parent; frame contents come from `renderFrame`.
export const FilmStrip: React.FC<{
  readonly count: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly gap?: number;
  readonly startNumber?: number;
  readonly renderFrame?: (i: number) => React.ReactNode;
  readonly glowIndex?: number;
  readonly glow?: number;
}> = ({
  count,
  frameWidth,
  frameHeight,
  gap = 30,
  startNumber = 11,
  renderFrame,
  glowIndex = -1,
  glow = 0,
}) => {
  const width = count * (frameWidth + gap) + gap;
  const height = frameHeight + MARGIN * 2;
  const holes = Math.floor(width / (HOLE_W + HOLE_GAP));
  const holeRow = (top: number) => (
    <div
      style={{
        position: "absolute",
        left: HOLE_GAP / 2,
        top,
        display: "flex",
        gap: HOLE_GAP,
      }}
    >
      {Array.from({ length: holes }).map((_, i) => (
        <div
          key={i}
          style={{
            width: HOLE_W,
            height: HOLE_H,
            borderRadius: 4,
            backgroundColor: "#050505",
            boxShadow: "inset 0 1px 2px rgba(255,255,255,0.06)",
          }}
        />
      ))}
    </div>
  );
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        background: "linear-gradient(180deg, #120f0d 0%, #1a1511 50%, #120f0d 100%)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
      }}
    >
      {holeRow(14)}
      {holeRow(height - 14 - HOLE_H)}
      <div
        style={{
          position: "absolute",
          left: gap,
          top: MARGIN,
          display: "flex",
          gap,
        }}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} style={{ position: "relative" }}>
            <FilmFrame
              width={frameWidth}
              height={frameHeight}
              glow={i === glowIndex ? glow : 0}
            >
              {renderFrame?.(i)}
            </FilmFrame>
            <div style={{ position: "absolute", left: 6, bottom: -MARGIN + 44 }}>
              <EdgeText>
                {startNumber + i}
                {i % 2 ? "A" : ""} ▸
              </EdgeText>
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 40, top: 44 + HOLE_H - 18 }}>
        <EdgeText>SAFETY FILM 400</EdgeText>
      </div>
    </div>
  );
};
