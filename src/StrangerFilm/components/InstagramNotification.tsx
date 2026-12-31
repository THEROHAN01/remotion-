import type React from "react";
import { COLORS, FONTS } from "../config";

// An Instagram-inspired notification banner (original design, no logo copy) in solid
// ink with cream type. `enter` 0..1 slides it down from the top with a soft settle.
export const InstagramNotification: React.FC<{
  readonly enter: number;
  readonly width?: number;
  readonly style?: React.CSSProperties;
}> = ({ enter, width = 900, style }) => (
  <div
    style={{
      width,
      padding: "30px 34px",
      borderRadius: 40,
      display: "flex",
      gap: 28,
      alignItems: "center",
      backgroundColor: COLORS.ink,
      border: `1.5px solid rgba(231,216,192,0.4)`,
      boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
      opacity: Math.min(1, enter * 1.6),
      translate: `0 ${(1 - enter) * -220}px`,
      filter: enter < 1 ? `blur(${(1 - enter) * 10}px)` : undefined,
      ...style,
    }}
  >
    <div style={{ width: 96, height: 96, flexShrink: 0, borderRadius: 28, backgroundColor: COLORS.red, border: `2px solid ${COLORS.cream}` }} />
    <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 700, letterSpacing: "0.26em", color: COLORS.cream }}>INSTAGRAM</div>
        <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 500, color: COLORS.beige }}>now</div>
      </div>
      <div style={{ fontFamily: FONTS.sans, fontSize: 36, fontWeight: 600, letterSpacing: "0.04em", color: COLORS.cream }}>New notification</div>
      <div style={{ width: "70%", height: 12, borderRadius: 6, backgroundColor: COLORS.cream, opacity: 0.3 }} />
    </div>
  </div>
);
