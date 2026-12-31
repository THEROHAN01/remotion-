import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { DatingProfileCard } from "../components/DatingProfileCard";
import { GradientBackground } from "../components/GradientBackground";
import { KineticTypography } from "../components/KineticTypography";
import { MatchReveal } from "../components/MatchReveal";
import { clamp, COLORS, EASE, EASE_IN_OUT } from "../config";

const TEXT = { position: "absolute", top: 230, left: 60, right: 60 } as const;
const CARD_W = 700;
const CARD_TOP = 540;

// Out-of-focus interface pieces behind the card, for depth.
const Ghost: React.FC<{ x: number; y: number; w: number; h: number; r: number }> = ({ x, y, w, h, r }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 36,
      rotate: `${r}deg`,
      background: "linear-gradient(180deg, rgba(247,241,255,0.10), rgba(247,241,255,0.03))",
      border: "1px solid rgba(247,241,255,0.10)",
      filter: "blur(6px)",
    }}
  />
);

// SCENE 02 - The match (150-329). Her profile card floats up, the camera leans in,
// and the world floods with colour on "IT'S A MATCH."
export const TheMatch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], clamp);
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 80, mass: 1 } });
  const bright = interpolate(frame, [105, 125], [0, 1], { ...clamp, easing: EASE });
  const wipe = interpolate(frame, [134, 162], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const cardAway = interpolate(frame, [134, 156], [0, 1], { ...clamp, easing: EASE });

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <GradientBackground mood="violet" />
      {/* background interface, moving opposite the camera */}
      <AbsoluteFill style={{ translate: `${interpolate(frame, [0, 180], [30, -40], clamp)}px ${interpolate(frame, [0, 180], [20, -30], clamp)}px` }}>
        <Ghost x={-120} y={420} w={360} h={520} r={-8} />
        <Ghost x={860} y={300} w={340} h={480} r={7} />
        <Ghost x={820} y={1420} w={380} h={420} r={-5} />
        <Ghost x={-90} y={1500} w={320} h={360} r={6} />
      </AbsoluteFill>
      <CameraMovement at={[0, 40, 75, 134]} scale={[0.96, 1, 1.07, 1.1]} y={[0, 0, 30, 40]} origin="50% 45%">
        <div
          style={{
            position: "absolute",
            left: (1080 - CARD_W) / 2,
            top: CARD_TOP,
            translate: `0 ${(1 - enter) * 1000 + cardAway * 120}px`,
            rotate: `${interpolate(enter, [0, 1], [10, -1.5])}deg`,
            scale: String(1 - cardAway * 0.25),
            opacity: 1 - cardAway,
          }}
        >
          <DatingProfileCard photo="hero" width={CARD_W} photoHeight={840} brightness={bright} />
        </div>
      </CameraMovement>
      <KineticTypography text={"OUT OF ALL\nTHE PROFILES..."} at={74} mode="mask" exitAt={101} size={92} tracking={0.03} style={{ ...TEXT, textShadow: "0 6px 40px rgba(8,4,20,0.7)" }} />
      <KineticTypography
        text={"SOMEHOW,\nI FOUND YOU."}
        at={104}
        mode="mask"
        exitAt={131}
        size={92}
        tracking={0.03}
        accent={{ lines: [1], color: COLORS.pink, italic: true }}
        style={{ ...TEXT, textShadow: "0 6px 40px rgba(8,4,20,0.7)" }}
      />
      {/* the match: colour floods out from the card */}
      <AbsoluteFill style={{ clipPath: `circle(${wipe * 1500}px at 50% 52%)` }}>
        <GradientBackground mood="match" />
      </AbsoluteFill>
      <MatchReveal at={140} photo="hero" />
      <AbsoluteFill style={{ backgroundColor: COLORS.white, opacity: interpolate(frame, [138, 142, 154], [0, 0.35, 0], clamp), mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
