import type React from "react";
import { COLORS } from "../config";

export const PHONE_W = 600;
export const PHONE_H = 1240;
const BEZEL = 16;

// An original, generic smartphone: dark body, lavender rim light, dynamic island and a
// glass reflection. `screenOn` 0..1 wakes the display; `glow` lights the edges.
export const PhoneMockup: React.FC<{
  readonly children?: React.ReactNode;
  readonly screenOn?: number;
  readonly glow?: number;
  readonly style?: React.CSSProperties;
}> = ({ children, screenOn = 1, glow = 0.5, style }) => (
  <div
    style={{
      position: "relative",
      width: PHONE_W,
      height: PHONE_H,
      borderRadius: 88,
      background: "linear-gradient(160deg, #2a2340 0%, #14111f 45%, #1d1830 100%)",
      boxShadow: [
        `0 0 0 2px rgba(185,162,255,${0.25 + glow * 0.35})`,
        `0 0 ${40 + glow * 80}px rgba(153,41,234,${0.25 * glow})`,
        "0 60px 120px rgba(0,0,0,0.6)",
        "inset 0 2px 0 rgba(255,255,255,0.12)",
      ].join(", "),
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: BEZEL,
        borderRadius: 88 - BEZEL,
        overflow: "hidden",
        backgroundColor: "#05040a",
      }}
    >
      <div style={{ position: "absolute", inset: 0, opacity: screenOn }}>{children}</div>
      {/* dynamic island */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: "50%",
          width: 150,
          height: 42,
          translate: "-50% 0",
          borderRadius: 21,
          backgroundColor: "#000",
        }}
      />
      {/* glass reflection */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 32%, transparent 45%)",
          pointerEvents: "none",
        }}
      />
    </div>
    {/* side buttons */}
    <div style={{ position: "absolute", right: -5, top: 260, width: 5, height: 120, borderRadius: 3, backgroundColor: COLORS.slate }} />
    <div style={{ position: "absolute", left: -5, top: 230, width: 5, height: 70, borderRadius: 3, backgroundColor: COLORS.slate }} />
    <div style={{ position: "absolute", left: -5, top: 320, width: 5, height: 70, borderRadius: 3, backgroundColor: COLORS.slate }} />
  </div>
);
