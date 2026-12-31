import type React from "react";
import { COLORS, FONTS } from "../config";

// A premium, Instagram-inspired notification banner (original design, no logo copy).
// `enter` 0..1 slides it down from the top with a blur settle.
export const InstagramNotification: React.FC<{
  readonly enter: number;
  readonly width?: number;
  readonly style?: React.CSSProperties;
}> = ({ enter, width = 900, style }) => (
  <div
    style={{
      width,
      padding: "30px 34px",
      borderRadius: 44,
      display: "flex",
      gap: 28,
      alignItems: "center",
      background: "linear-gradient(180deg, rgba(247,241,255,0.20) 0%, rgba(247,241,255,0.11) 100%)",
      border: "1px solid rgba(247,241,255,0.35)",
      boxShadow: "0 40px 100px rgba(10,2,30,0.55), inset 0 1px 0 rgba(255,255,255,0.4)",
      backdropFilter: "blur(24px)",
      opacity: Math.min(1, enter * 1.6),
      translate: `0 ${(1 - enter) * -220}px`,
      filter: enter < 1 ? `blur(${(1 - enter) * 12}px)` : undefined,
      ...style,
    }}
  >
    <div
      style={{
        width: 96,
        height: 96,
        flexShrink: 0,
        borderRadius: 28,
        background: `linear-gradient(225deg, ${COLORS.purple} 0%, ${COLORS.pink} 55%, ${COLORS.yellow} 100%)`,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
      }}
    />
    <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 700, letterSpacing: "0.26em", color: COLORS.white }}>
          INSTAGRAM
        </div>
        <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 500, color: COLORS.lavender }}>now</div>
      </div>
      <div style={{ fontFamily: FONTS.sans, fontSize: 36, fontWeight: 600, letterSpacing: "0.04em", color: COLORS.white }}>
        New notification
      </div>
      <div style={{ width: "70%", height: 12, borderRadius: 6, backgroundColor: "rgba(247,241,255,0.35)" }} />
    </div>
  </div>
);
