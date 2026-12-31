import type React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, COLORS, DUR, EASE, EASE_IN, FONTS } from "../config";

type Mode = "chars" | "mask" | "fade" | "type" | "pop" | "words";

// Typography as a moving object. Lines split on "\n".
//   chars - characters stagger in with opacity and a small rise
//   mask  - each line slides up out of a clipping mask
//   fade  - whole block fades, rises and settles its tracking
//   type  - characters appear one by one
//   pop   - characters scale up from 60 % with a blur, staggered (big statements)
//   words - words rise out of a soft blur one after another
// `accent` lines (0-based) get the accent colour/italic: use it to make a phrase prominent.
// `at` / `exitAt` are in the enclosing sequence's frames.
export const KineticTypography: React.FC<{
  readonly text: string;
  readonly at: number;
  readonly mode?: Mode;
  readonly exitAt?: number;
  readonly exitDuration?: number;
  readonly duration?: number;
  readonly stagger?: number;
  readonly font?: keyof typeof FONTS;
  readonly size: number;
  readonly weight?: number;
  readonly italic?: boolean;
  readonly tracking?: number;
  readonly trackingFrom?: number;
  readonly lineHeight?: number;
  readonly color?: string;
  readonly accent?: { lines: number[]; color: string; italic?: boolean; size?: number };
  readonly align?: "left" | "center" | "right";
  readonly style?: React.CSSProperties;
}> = ({
  text,
  at,
  mode = "chars",
  exitAt,
  exitDuration = 12,
  duration = DUR.text,
  stagger = 1.2,
  font = "serif",
  size,
  weight = 500,
  italic = false,
  tracking = 0.04,
  trackingFrom,
  lineHeight = 1.06,
  color = COLORS.cream,
  accent,
  align = "center",
  style,
}) => {
  const frame = useCurrentFrame();
  const local = frame - at;
  if (local < -1) return null;
  const exit =
    exitAt === undefined
      ? 0
      : interpolate(frame, [exitAt, exitAt + exitDuration], [0, 1], { ...clamp, easing: EASE_IN });
  if (exit >= 1) return null;
  const enter = interpolate(local, [0, duration], [0, 1], { ...clamp, easing: EASE });
  const letterSpacing =
    trackingFrom === undefined
      ? tracking
      : interpolate(local, [0, duration * 2.2], [trackingFrom, tracking], { ...clamp, easing: EASE });
  const lines = text.split("\n");
  let charIndex = 0;
  let wordIndex = 0;

  const lineStyle = (li: number): React.CSSProperties =>
    accent?.lines.includes(li)
      ? {
          color: accent.color,
          fontStyle: accent.italic ? "italic" : undefined,
          fontSize: accent.size,
        }
      : {};

  return (
    <div
      style={{
        fontFamily: FONTS[font],
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? "italic" : "normal",
        letterSpacing: `${letterSpacing}em`,
        lineHeight,
        color,
        textAlign: align,
        opacity: (mode === "fade" ? enter : 1) * (1 - exit),
        translate: `0 ${(mode === "fade" ? (1 - enter) * 24 : 0) - exit * 16}px`,
        filter: exit > 0 ? `blur(${exit * 6}px)` : undefined,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {lines.map((line, li) => {
        if (mode === "mask") {
          const p = interpolate(local - li * 6, [0, duration + 4], [0, 1], { ...clamp, easing: EASE });
          return (
            <div key={li} style={{ overflow: "hidden", padding: "0.04em 0.1em 0.1em", margin: "-0.04em -0.1em -0.1em", ...lineStyle(li) }}>
              <div style={{ translate: `0 ${(1 - p) * 115}%` }}>{line}</div>
            </div>
          );
        }
        if (mode === "fade") return <div key={li} style={lineStyle(li)}>{line}</div>;
        if (mode === "words") {
          return (
            <div key={li} style={lineStyle(li)}>
              {line.split(" ").map((w, wi, arr) => {
                const i = wordIndex++;
                const p = interpolate(local - i * stagger, [0, duration], [0, 1], { ...clamp, easing: EASE });
                return (
                  <span
                    key={wi}
                    style={{
                      display: "inline-block",
                      opacity: p,
                      translate: `0 ${(1 - p) * 0.35}em`,
                      filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
                      whiteSpace: "pre",
                    }}
                  >
                    {w}
                    {wi < arr.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </div>
          );
        }
        return (
          <div key={li} style={lineStyle(li)}>
            {line.split("").map((ch, ci) => {
              const i = charIndex++;
              if (mode === "type") {
                return (
                  <span key={ci} style={{ opacity: local >= i * stagger ? 1 : 0 }}>
                    {ch}
                  </span>
                );
              }
              const p = interpolate(local - i * stagger, [0, duration], [0, 1], { ...clamp, easing: EASE });
              const pop = mode === "pop";
              return (
                <span
                  key={ci}
                  style={{
                    display: "inline-block",
                    whiteSpace: "pre",
                    opacity: p,
                    translate: pop ? undefined : `0 ${(1 - p) * 0.25}em`,
                    scale: pop ? String(0.6 + p * 0.4) : undefined,
                    filter: pop && p < 1 ? `blur(${(1 - p) * 12}px)` : undefined,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
