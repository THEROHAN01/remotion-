import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { KineticTypography } from "../components/KineticTypography";
import { clamp, COLORS, EASE, EASE_IN_OUT, FONTS } from "../config";

const CENTER = {
  position: "absolute",
  left: 60,
  right: 60,
  top: 0,
  bottom: 0,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
} as const;

// SCENE 06 - The emotional conclusion (990-1199). Solid ink, two thin cream rules that
// frame the words like a title card, and the honest lines one at a time.
export const TheConclusion: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const rule = interpolate(frame, [4, 34], [0, 1], { ...clamp, easing: EASE });
  const breathe = interpolate(frame, [0, 226], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const rulesOut = interpolate(frame, [206, 222], [1, 0], clamp);
  const gap = 330 + breathe * 24;
  const reel = interpolate(frame, [0, 226], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, opacity: fadeIn }}>
      {/* title-card rules */}
      {[-1, 1].map((d) => (
        <div
          key={d}
          style={{
            position: "absolute",
            left: "50%",
            top: 960 + d * gap,
            width: 620 * rule,
            height: 1.5,
            translate: "-50% 0",
            backgroundColor: COLORS.cream,
            opacity: 0.45 * rulesOut,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 960 + gap + 26,
          textAlign: "center",
          fontFamily: FONTS.sans,
          fontSize: 17,
          fontWeight: 600,
          letterSpacing: "0.4em",
          color: COLORS.beige,
          opacity: rule * 0.7 * rulesOut,
        }}
      >
        REEL 06 · {String(Math.floor(reel * 24) + 1).padStart(2, "0")}
      </div>

      <KineticTypography text="WE HAVEN'T EVEN MET..." at={8} mode="chars" stagger={0.5} duration={14} exitAt={44} exitDuration={6} size={84} tracking={0.03} style={CENTER} />
      <KineticTypography
        text={"YET I SOMEHOW\nLOOK FORWARD TO\nOUR CONVERSATIONS."}
        at={50}
        mode="mask"
        duration={20}
        exitAt={106}
        exitDuration={10}
        size={80}
        tracking={0.02}
        lineHeight={1.08}
        accent={{ lines: [1], color: COLORS.red, italic: true }}
        style={CENTER}
      />
      <KineticTypography text={"NO SHARED\nMEMORIES YET."} at={114} mode="mask" duration={12} exitAt={132} exitDuration={6} font="sans" size={50} weight={600} tracking={0.12} lineHeight={1.25} style={CENTER} />
      <KineticTypography text={"NO FIRST\nMEETING."} at={136} mode="mask" duration={12} exitAt={152} exitDuration={6} font="sans" size={50} weight={600} tracking={0.12} lineHeight={1.25} style={CENTER} />
      <KineticTypography text={"NO IDEA WHAT\nHAPPENS NEXT."} at={156} mode="mask" duration={12} exitAt={172} exitDuration={6} font="sans" size={50} weight={600} tracking={0.12} lineHeight={1.25} style={CENTER} />
      <KineticTypography
        text={"AND THAT'S\nOKAY."}
        at={176}
        mode="mask"
        duration={14}
        exitAt={211}
        exitDuration={10}
        size={128}
        weight={500}
        tracking={0.02}
        lineHeight={0.98}
        accent={{ lines: [1], color: COLORS.red, italic: true }}
        style={CENTER}
      />
    </AbsoluteFill>
  );
};
