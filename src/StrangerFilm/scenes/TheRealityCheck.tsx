import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { GradientBackground } from "../components/GradientBackground";
import { KineticTypography } from "../components/KineticTypography";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

export const FRAME_W = 640;
export const FRAME_H = 840;

// The empty digital frame: thin lavender border, viewfinder corners, soft inner light.
export const EmptyFrame: React.FC<{ readonly glow: number; readonly fill?: React.ReactNode }> = ({ glow, fill }) => (
  <div
    style={{
      position: "relative",
      width: FRAME_W,
      height: FRAME_H,
      borderRadius: 30,
      border: `2px solid rgba(185,162,255,${0.35 + glow * 0.45})`,
      background: "linear-gradient(180deg, rgba(185,162,255,0.06) 0%, rgba(185,162,255,0.02) 100%)",
      boxShadow: `0 0 ${50 + glow * 90}px rgba(185,162,255,${0.15 + glow * 0.3}), inset 0 0 60px rgba(185,162,255,${0.05 + glow * 0.1})`,
      overflow: "hidden",
    }}
  >
    {fill}
    {[
      { left: 26, top: 26, b: "borderLeft", c: "borderTop" },
      { right: 26, top: 26, b: "borderRight", c: "borderTop" },
      { left: 26, bottom: 26, b: "borderLeft", c: "borderBottom" },
      { right: 26, bottom: 26, b: "borderRight", c: "borderBottom" },
    ].map(({ b, c, ...pos }, i) => (
      <div key={i} style={{ position: "absolute", width: 36, height: 36, ...pos, [b]: `2px solid ${COLORS.lavender}`, [c]: `2px solid ${COLORS.lavender}`, opacity: 0.7 }} />
    ))}
  </div>
);

const LINE = { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, display: "flex", flexDirection: "column", justifyContent: "center" } as const;

// SCENE 06 - The reality check (1020-1169). Back to midnight. An empty frame and
// the honest lines, one at a time.
export const TheRealityCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 18], [0, 1], clamp);
  const breathe = interpolate(frame, [0, 166], [0.94, 1.02], { ...clamp, easing: EASE_IN_OUT });
  const glow = interpolate(frame, [100, 140], [0.2, 0.7], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <GradientBackground mood="midnight" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", scale: String(breathe) }}>
        <EmptyFrame glow={glow} />
      </AbsoluteFill>
      <AbsoluteFill>
        <KineticTypography text={"NO SHARED\nMEMORIES YET."} at={10} mode="mask" exitAt={38} exitDuration={8} font="sans" size={50} weight={600} tracking={0.1} lineHeight={1.2} style={LINE} />
        <KineticTypography text={"NO FIRST\nMEETING."} at={44} mode="mask" exitAt={72} exitDuration={8} font="sans" size={50} weight={600} tracking={0.1} lineHeight={1.2} style={LINE} />
        <KineticTypography text={"NO IDEA WHAT\nHAPPENS NEXT."} at={78} mode="mask" exitAt={104} exitDuration={8} font="sans" size={50} weight={600} tracking={0.1} lineHeight={1.2} style={LINE} />
        <KineticTypography
          text={"AND THAT'S\nOKAY."}
          at={110}
          mode="mask"
          duration={20}
          exitAt={142}
          exitDuration={12}
          size={124}
          italic
          tracking={0.01}
          lineHeight={0.95}
          accent={{ lines: [1], color: COLORS.lavender }}
          style={LINE}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
