import type React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { clamp, COLORS, PHOTO_GRADE, PHOTOS, type PhotoKey } from "../config";

// A photograph with a natural, restored-print grade. `reveal` 0..1 develops it in, like
// a print in the tray: from soft, dim and desaturated to full colour.
// `variant`: bare | print (thin cream border) | polaroid (thick bottom).
export const CinematicPhotoFrame: React.FC<{
  readonly photo: PhotoKey;
  readonly reveal?: number;
  readonly blur?: number;
  readonly brightness?: number;
  readonly radius?: number;
  readonly variant?: "bare" | "print" | "polaroid";
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({ photo, reveal = 1, blur = 0, brightness = 1, radius = 4, variant = "bare", style, children }) => {
  const { src, position } = PHOTOS[photo];
  const b = interpolate(reveal, [0, 1], [12, 0], clamp) + blur;
  const sat = interpolate(reveal, [0, 1], [0.2, 1], clamp);
  const pad: React.CSSProperties =
    variant === "print"
      ? { padding: 14, backgroundColor: COLORS.cream, boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }
      : variant === "polaroid"
        ? { padding: "18px 18px 76px", backgroundColor: COLORS.cream, boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }
        : {};
  return (
    <div style={{ position: "relative", borderRadius: radius, opacity: interpolate(reveal, [0, 0.5], [0, 1], clamp), ...pad, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: radius, overflow: "hidden", backgroundColor: COLORS.brown }}>
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: position,
            filter: `${PHOTO_GRADE} saturate(${sat}) brightness(${(0.78 + reveal * 0.22) * brightness})${b > 0.05 ? ` blur(${b}px)` : ""}`,
            scale: String(1.04 - reveal * 0.04),
          }}
        />
      </div>
      {children}
    </div>
  );
};
