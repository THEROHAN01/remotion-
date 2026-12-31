import type React from "react";
import { COLORS, FONTS, type PhotoKey } from "../config";
import { CinematicPhotoFrame } from "./CinematicPhotoFrame";

// An editorial profile card in solid ink and cream: one large photograph, placeholder
// lines (no invented profile text) and a quiet "like" control that turns burgundy
// when `brightness` passes 0.5 (the "I found you" beat).
export const DatingProfileCard: React.FC<{
  readonly photo: PhotoKey;
  readonly width?: number;
  readonly photoHeight?: number;
  readonly brightness?: number;
  readonly reveal?: number;
  readonly style?: React.CSSProperties;
}> = ({ photo, width = 720, photoHeight = 880, brightness = 0, reveal = 1, style }) => (
  <div
    style={{
      width,
      padding: 18,
      borderRadius: 40,
      backgroundColor: COLORS.ink,
      border: `2px solid rgba(231,216,192,${0.25 + brightness * 0.5})`,
      boxShadow: "0 50px 120px rgba(0,0,0,0.65)",
      ...style,
    }}
  >
    <CinematicPhotoFrame photo={photo} reveal={reveal} brightness={1 + brightness * 0.1} radius={26} style={{ width: width - 36, height: photoHeight }} />
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 14px 10px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, letterSpacing: "0.3em", color: COLORS.beige }}>PROFILE</div>
        <div style={{ width: 300, height: 16, borderRadius: 8, backgroundColor: COLORS.cream, opacity: 0.6 }} />
        <div style={{ width: 200, height: 12, borderRadius: 6, backgroundColor: COLORS.cream, opacity: 0.25 }} />
      </div>
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: brightness > 0.5 ? COLORS.burgundy : "transparent",
          border: `2px solid ${COLORS.cream}`,
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={COLORS.cream} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
      </div>
    </div>
  </div>
);
