import type React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { clamp, COLORS, PHOTO_GRADE, PHOTOS, type PhotoKey } from "../config";

// A photograph with a natural grade. Environment light (lavender/pink) is a soft-light
// layer on top rather than a filter, so skin tones stay true. `reveal` 0..1 develops it
// in from blurred and dim. `variant` picks the frame: bare, a thin print border, or glass.
export const CinematicPhotoFrame: React.FC<{
  readonly photo: PhotoKey;
  readonly reveal?: number;
  readonly tint?: number;
  readonly blur?: number;
  readonly brightness?: number;
  readonly radius?: number;
  readonly variant?: "bare" | "print" | "glass";
  readonly style?: React.CSSProperties;
}> = ({ photo, reveal = 1, tint = 0.18, blur = 0, brightness = 1, radius = 24, variant = "bare", style }) => {
  const { src, position } = PHOTOS[photo];
  const b = interpolate(reveal, [0, 1], [14, 0], clamp) + blur;
  const frameStyle: React.CSSProperties =
    variant === "print"
      ? { padding: 12, backgroundColor: COLORS.white, boxShadow: "0 40px 90px rgba(6,3,20,0.55)" }
      : variant === "glass"
        ? {
            padding: 10,
            backgroundColor: "rgba(247,241,255,0.08)",
            border: "1px solid rgba(247,241,255,0.22)",
            boxShadow: "0 40px 90px rgba(6,3,20,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
          }
        : {};
  return (
    <div
      style={{
        position: "relative",
        borderRadius: radius + (variant === "bare" ? 0 : 10),
        opacity: interpolate(reveal, [0, 0.5], [0, 1], clamp),
        ...frameStyle,
        ...style,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: radius, overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: position,
            filter: `${PHOTO_GRADE} brightness(${(0.8 + reveal * 0.2) * brightness})${b > 0.05 ? ` blur(${b}px)` : ""}`,
            scale: String(1.05 - reveal * 0.05),
          }}
        />
        <AbsoluteFill
          style={{
            mixBlendMode: "soft-light",
            opacity: tint,
            background: `linear-gradient(160deg, ${COLORS.lavender} 0%, transparent 50%, ${COLORS.pink} 100%)`,
          }}
        />
      </div>
    </div>
  );
};
