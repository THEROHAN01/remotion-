import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, COLORS, FONTS } from "../config";

const DEPTH = [
  { scale: 1, blur: 0, opacity: 1 },
  { scale: 0.82, blur: 2.5, opacity: 0.75 },
  { scale: 0.66, blur: 6, opacity: 0.45 },
];

// An abstract message: placeholder lines instead of words (no invented conversation).
// `depth` 0 (front) .. 2 (far) sets scale, blur and opacity. Received bubbles are
// slate glass, sent ones the purple-pink gradient. Springs in from its side.
export const MessageBubble: React.FC<{
  readonly side: "left" | "right";
  readonly at: number;
  readonly lines: number[];
  readonly label?: string;
  readonly depth?: 0 | 1 | 2;
  readonly width?: number;
  readonly style?: React.CSSProperties;
}> = ({ side, at, lines, label, depth = 0, width = 520, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 140, mass: 0.7 } });
  const d = DEPTH[depth];
  const sent = side === "right";
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        alignItems: sent ? "flex-end" : "flex-start",
        opacity: interpolate(p, [0, 0.5], [0, 1], clamp) * d.opacity,
        translate: `${(1 - p) * (sent ? 160 : -160)}px ${(1 - p) * 30}px`,
        scale: String(d.scale * (0.9 + p * 0.1)),
        filter: d.blur ? `blur(${d.blur}px)` : undefined,
        transformOrigin: sent ? "100% 50%" : "0% 50%",
        ...style,
      }}
    >
      <div
        style={{
          width,
          padding: "28px 32px",
          borderRadius: sent ? "36px 36px 10px 36px" : "36px 36px 36px 10px",
          background: sent
            ? `linear-gradient(135deg, ${COLORS.purple} 0%, ${COLORS.pink} 100%)`
            : "linear-gradient(180deg, rgba(247,241,255,0.14) 0%, rgba(247,241,255,0.08) 100%)",
          border: sent ? "none" : "1px solid rgba(247,241,255,0.18)",
          boxShadow: sent ? "0 24px 60px rgba(153,41,234,0.35)" : "0 24px 60px rgba(5,2,18,0.4)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {lines.map((w, i) => (
          <div
            key={i}
            style={{
              height: 15,
              width: `${w * 100}%`,
              borderRadius: 8,
              backgroundColor: COLORS.white,
              opacity: sent ? 0.75 : 0.45,
            }}
          />
        ))}
      </div>
      {label ? (
        <div
          style={{
            marginTop: 12,
            fontFamily: FONTS.sans,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: "0.22em",
            color: COLORS.muted,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

// Three dots bouncing in sequence, frame-driven.
export const TypingIndicator: React.FC<{ readonly at: number; readonly until: number; readonly style?: React.CSSProperties }> = ({
  at,
  until,
  style,
}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > until + 8) return null;
  const vis = interpolate(frame, [at, at + 6, until, until + 8], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        display: "inline-flex",
        gap: 12,
        padding: "24px 30px",
        borderRadius: "32px 32px 32px 10px",
        background: "rgba(247,241,255,0.12)",
        border: "1px solid rgba(247,241,255,0.18)",
        opacity: vis,
        ...style,
      }}
    >
      {[0, 1, 2].map((i) => {
        const lift = Math.max(0, Math.sin(((frame - at - i * 5) / 18) * Math.PI * 2));
        return (
          <div
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: COLORS.lavender,
              opacity: 0.4 + lift * 0.6,
              translate: `0 ${-lift * 8}px`,
            }}
          />
        );
      })}
    </div>
  );
};
