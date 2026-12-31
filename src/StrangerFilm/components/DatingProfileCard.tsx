import type React from "react";
import { COLORS, FONTS, type PhotoKey } from "../config";
import { CinematicPhotoFrame } from "./CinematicPhotoFrame";

// An editorial profile card: one large photograph, a glass caption panel with
// placeholder lines (no invented profile text) and a quiet "like" control.
// `brightness` lifts the photo and lights the rim for the "I found you" beat.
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
      borderRadius: 48,
      background: "linear-gradient(180deg, rgba(247,241,255,0.12) 0%, rgba(247,241,255,0.05) 100%)",
      border: `1px solid rgba(247,241,255,${0.18 + brightness * 0.3})`,
      boxShadow: [
        "0 50px 120px rgba(5,2,18,0.6)",
        `0 0 ${brightness * 90}px rgba(255,95,207,${brightness * 0.45})`,
        "inset 0 1px 0 rgba(255,255,255,0.2)",
      ].join(", "),
      ...style,
    }}
  >
    <CinematicPhotoFrame
      photo={photo}
      reveal={reveal}
      brightness={1 + brightness * 0.12}
      radius={34}
      tint={0.12}
      style={{ width: width - 36, height: photoHeight }}
    />
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 14px 10px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, letterSpacing: "0.3em", color: COLORS.muted }}>
          PROFILE
        </div>
        <div style={{ width: 300, height: 16, borderRadius: 8, backgroundColor: "rgba(247,241,255,0.5)" }} />
        <div style={{ width: 200, height: 12, borderRadius: 6, backgroundColor: "rgba(247,241,255,0.22)" }} />
      </div>
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: brightness > 0.5 ? `linear-gradient(135deg, ${COLORS.purple}, ${COLORS.pink})` : "rgba(247,241,255,0.1)",
          border: "1px solid rgba(247,241,255,0.3)",
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={COLORS.white} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
      </div>
    </div>
  </div>
);
