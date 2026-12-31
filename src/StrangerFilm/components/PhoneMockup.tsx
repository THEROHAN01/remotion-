import type React from "react";
import { COLORS } from "../config";

export const PHONE_W = 600;
export const PHONE_H = 1240;
const BEZEL = 16;

// A generic, original smartphone in solid ink with a thin cream rim. `screenOn` 0..1
// wakes the display; `glow` adds a faint warm halo (projector light catching it).
export const PhoneMockup: React.FC<{
  readonly children?: React.ReactNode;
  readonly screenOn?: number;
  readonly glow?: number;
  readonly style?: React.CSSProperties;
}> = ({ children, screenOn = 1, glow = 0.3, style }) => (
  <div
    style={{
      position: "relative",
      width: PHONE_W,
      height: PHONE_H,
      borderRadius: 88,
      backgroundColor: "#0e0b0b",
      boxShadow: [
        `0 0 0 2px rgba(231,216,192,${0.22 + glow * 0.25})`,
        `0 0 ${30 + glow * 60}px rgba(231,216,192,${0.08 * glow})`,
        "0 60px 120px rgba(0,0,0,0.65)",
      ].join(", "),
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: BEZEL, borderRadius: 88 - BEZEL, overflow: "hidden", backgroundColor: "#050404" }}>
      <div style={{ position: "absolute", inset: 0, opacity: screenOn }}>{children}</div>
      <div style={{ position: "absolute", top: 22, left: "50%", width: 150, height: 42, translate: "-50% 0", borderRadius: 21, backgroundColor: "#000" }} />
    </div>
    <div style={{ position: "absolute", right: -5, top: 260, width: 5, height: 120, borderRadius: 3, backgroundColor: COLORS.brown }} />
    <div style={{ position: "absolute", left: -5, top: 230, width: 5, height: 70, borderRadius: 3, backgroundColor: COLORS.brown }} />
    <div style={{ position: "absolute", left: -5, top: 320, width: 5, height: 70, borderRadius: 3, backgroundColor: COLORS.brown }} />
  </div>
);
