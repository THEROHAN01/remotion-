import type React from "react";
import { COLORS, FONTS } from "../config";

// A single exposure on a strip: dark gate with a slightly irregular inner edge.
export const FilmFrame: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly children?: React.ReactNode;
  readonly glow?: number;
}> = ({ width, height, children, glow = 0 }) => (
  <div
    style={{
      position: "relative",
      width,
      height,
      borderRadius: 7,
      overflow: "hidden",
      backgroundColor: COLORS.brown,
      boxShadow: `inset 0 0 0 2px rgba(0,0,0,0.7), inset 0 0 40px rgba(0,0,0,0.85), 0 0 ${60 * glow}px ${COLORS.cream}${Math.round(glow * 80)
        .toString(16)
        .padStart(2, "0")}`,
    }}
  >
    {children}
    {/* uneven exposure edge */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 7,
        boxShadow: "inset 3px 0 6px rgba(0,0,0,0.6), inset -2px 0 5px rgba(0,0,0,0.5)",
      }}
    />
  </div>
);

// Edge markings printed on the film base (generic, no brand).
export const EdgeText: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => (
  <div
    style={{
      fontFamily: FONTS.sans,
      fontSize: 15,
      fontWeight: 600,
      letterSpacing: "0.2em",
      color: COLORS.beige,
      opacity: 0.55,
    }}
  >
    {children}
  </div>
);
