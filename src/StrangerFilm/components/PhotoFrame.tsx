import type React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { clamp, PHOTO_GRADE, PHOTOS, type PhotoKey } from "../config";

// One graded photograph filling its box. `reveal` 0..1 drives a develop-in:
// from blurred, dark and desaturated to the final warm grade.
export const PhotoFrame: React.FC<{
  readonly photo: PhotoKey;
  readonly reveal?: number;
  readonly style?: React.CSSProperties;
  readonly blur?: number;
}> = ({ photo, reveal = 1, style, blur = 0 }) => {
  const { src, position } = PHOTOS[photo];
  const sat = interpolate(reveal, [0, 1], [0.15, 1], clamp);
  const b = interpolate(reveal, [0, 1], [16, 0], clamp) + blur;
  return (
    <div style={{ position: "relative", overflow: "hidden", ...style }}>
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: position,
          opacity: interpolate(reveal, [0, 0.6], [0, 1], clamp),
          filter: `${PHOTO_GRADE} saturate(${sat}) brightness(${0.75 + reveal * 0.25})${b > 0.05 ? ` blur(${b}px)` : ""}`,
          scale: String(1.04 - reveal * 0.04),
        }}
      />
    </div>
  );
};
