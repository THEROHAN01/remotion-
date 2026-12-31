import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, COLORS, FONTS } from "../config";

// An abstract message: placeholder lines instead of words (no invented conversation),
// a small label, and `warmth` 0..1 that shifts it from cool grey to amber.
export const ChatBubble: React.FC<{
  readonly side: "left" | "right";
  readonly at: number;
  readonly lines: number[];
  readonly label: string;
  readonly warmth?: number;
  readonly width?: number;
}> = ({ side, at, lines, label, warmth = 0, width = 520 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - at,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.8 },
  });
  if (frame < at) return null;
  const fromRight = 140;
  const cold = side === "left" ? [42, 42, 44] : [58, 58, 60];
  const warm = side === "left" ? [74, 58, 46] : [168, 120, 82];
  const c = cold.map((v, i) => Math.round(v + (warm[i] - v) * warmth));
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: side === "left" ? "flex-start" : "flex-end",
        opacity: interpolate(p, [0, 0.6], [0, 1], clamp),
        translate: `${(1 - p) * fromRight}px 0`,
      }}
    >
      <div
        style={{
          width,
          padding: "26px 30px",
          borderRadius: side === "left" ? "30px 30px 30px 8px" : "30px 30px 8px 30px",
          backgroundColor: `rgb(${c.join(",")})`,
          border: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {lines.map((w, i) => (
          <div
            key={i}
            style={{
              height: 14,
              width: `${w * 100}%`,
              borderRadius: 7,
              backgroundColor: COLORS.softWhite,
              opacity: 0.38,
            }}
          />
        ))}
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: FONTS.sans,
          fontSize: 19,
          fontWeight: 500,
          letterSpacing: "0.22em",
          color: COLORS.grey,
          opacity: 0.8,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// Three dots bouncing in sequence, frame-driven.
export const TypingIndicator: React.FC<{ readonly at: number; readonly until: number }> = ({
  at,
  until,
}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > until + 8) return null;
  const vis = interpolate(frame, [at, at + 6, until, until + 8], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        display: "inline-flex",
        gap: 10,
        padding: "22px 28px",
        borderRadius: "28px 28px 28px 8px",
        backgroundColor: "#2c2a28",
        opacity: vis,
      }}
    >
      {[0, 1, 2].map((i) => {
        const ph = (frame - at - i * 5) / 18;
        const lift = Math.max(0, Math.sin(ph * Math.PI * 2));
        return (
          <div
            key={i}
            style={{
              width: 14,
              height: 14,
              borderRadius: 7,
              backgroundColor: COLORS.ivory,
              opacity: 0.35 + lift * 0.5,
              translate: `0 ${-lift * 7}px`,
            }}
          />
        );
      })}
    </div>
  );
};
