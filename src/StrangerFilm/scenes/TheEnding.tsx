import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EmptyFrame } from "../components/EmptyFrame";
import { KineticTypography } from "../components/KineticTypography";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

const CENTER = {
  position: "absolute",
  left: 60,
  right: 60,
  top: 0,
  bottom: 0,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
} as const;

const SHADOW = "0 3px 24px rgba(0,0,0,0.85)";

// SCENE 07 - The ending (1200-1349). Solid black, one empty frame of film, the camera
// moving in while a faint warm light develops in the gate. It stays empty.
export const TheEnding: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const push = interpolate(frame, [0, 150], [1, 1.22], { ...clamp, easing: EASE_IN_OUT });
  const light = interpolate(frame, [10, 110], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const toBlack = interpolate(frame, [128, 149], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, opacity: fadeIn }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", scale: String(push) }}>
        <EmptyFrame width={600} height={790} light={light} label="TBD ▸" />
      </AbsoluteFill>
      {/* type stays outside the push so it is crisp and still */}
      <KineticTypography
        text={"I THINK THIS COULD BE\nA NICE STORY."}
        at={14}
        mode="fade"
        duration={20}
        exitAt={66}
        exitDuration={10}
        size={70}
        tracking={0.03}
        trackingFrom={0.2}
        lineHeight={1.1}
        style={{ ...CENTER, textShadow: SHADOW }}
      />
      <div style={{ ...CENTER, gap: 28 }}>
        <KineticTypography text="TO BE CONTINUED..." at={76} mode="chars" stagger={1.3} duration={18} size={88} italic tracking={0.02} style={{ textShadow: SHADOW }} />
        <KineticTypography text="NEXT CHAPTER: TBD." at={100} mode="fade" font="sans" size={26} weight={600} tracking={0.36} trackingFrom={0.6} color={COLORS.beige} style={{ textShadow: SHADOW }} />
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: toBlack }} />
    </AbsoluteFill>
  );
};
