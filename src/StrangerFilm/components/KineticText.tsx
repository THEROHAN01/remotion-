import type React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, COLORS, DUR, EASE, EASE_IN, FONTS } from "../config";

type Mode = "chars" | "mask" | "fade" | "type";

// Typography as an object. Lines are split on "\n".
//   chars - characters stagger in with opacity and a small rise
//   mask  - each line slides up out of a clipping mask
//   fade  - whole block fades, rises and tightens its tracking
//   type  - characters appear one by one, like a terminal
// `at` / `exitAt` are in the enclosing sequence's frames.
export const KineticText: React.FC<{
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
  weight = 400,
  italic = false,
  tracking = 0.08,
  trackingFrom,
  lineHeight = 1.12,
  color = COLORS.cream,
  align = "center",
  style,
}) => {
  const frame = useCurrentFrame();
  const local = frame - at;
  if (local < -1) return null;
  const exit =
    exitAt === undefined
      ? 0
      : interpolate(frame, [exitAt, exitAt + exitDuration], [0, 1], {
          ...clamp,
          easing: EASE_IN,
        });
  if (exit >= 1) return null;
  const lines = text.split("\n");
  const enter = interpolate(local, [0, duration], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  const letterSpacing =
    trackingFrom === undefined
      ? tracking
      : interpolate(local, [0, duration * 2.2], [trackingFrom, tracking], {
          ...clamp,
          easing: EASE,
        });

  let charIndex = 0;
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
        translate: `0 ${(mode === "fade" ? (1 - enter) * 18 : 0) - exit * 12}px`,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {lines.map((line, li) => {
        if (mode === "mask") {
          const p = interpolate(local - li * 7, [0, duration + 4], [0, 1], {
            ...clamp,
            easing: EASE,
          });
          return (
            <div
              key={li}
              style={{ overflow: "hidden", paddingBottom: "0.08em" }}
            >
              <div style={{ translate: `0 ${(1 - p) * 110}%`, opacity: 0.2 + p * 0.8 }}>
                {line}
              </div>
            </div>
          );
        }
        if (mode === "fade") return <div key={li}>{line}</div>;
        return (
          <div key={li}>
            {line.split("").map((ch, ci) => {
              const i = charIndex++;
              if (mode === "type") {
                return (
                  <span key={ci} style={{ opacity: local >= i * stagger ? 1 : 0 }}>
                    {ch}
                  </span>
                );
              }
              const p = interpolate(local - i * stagger, [0, duration], [0, 1], {
                ...clamp,
                easing: EASE,
              });
              return (
                <span
                  key={ci}
                  style={{
                    display: "inline-block",
                    whiteSpace: "pre",
                    opacity: p,
                    translate: `0 ${(1 - p) * 0.25}em`,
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
