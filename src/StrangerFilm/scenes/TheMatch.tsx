import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { DatingProfileCard } from "../components/DatingProfileCard";
import { KineticTypography } from "../components/KineticTypography";
import { MatchReveal } from "../components/MatchReveal";
import { clamp, COLORS, EASE, EASE_IN_OUT } from "../config";

const TEXT = { position: "absolute", top: 240, left: 60, right: 60 } as const;
const CARD_W = 700;
const CARD_TOP = 560;

// Thin cream outlines of other profiles, far behind the card, drifting for parallax.
const Ghost: React.FC<{ x: number; y: number; w: number; h: number; r: number }> = ({ x, y, w, h, r }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 30,
      rotate: `${r}deg`,
      backgroundColor: COLORS.brown,
      border: "1px solid rgba(231,216,192,0.12)",
      opacity: 0.55,
    }}
  />
);

// SCENE 02 - The match (150-329). Her profile card rises, the camera leans in,
// and solid burgundy floods the frame on "IT'S A MATCH."
export const TheMatch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], clamp);
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 80, mass: 1 } });
  const bright = interpolate(frame, [105, 125], [0, 1], { ...clamp, easing: EASE });
  const wipe = interpolate(frame, [134, 162], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const cardAway = interpolate(frame, [138, 158], [0, 1], { ...clamp, easing: EASE });

  return (
    <AbsoluteFill style={{ opacity: fadeIn, backgroundColor: COLORS.ink }}>
      <AbsoluteFill
        style={{
          translate: `${interpolate(frame, [0, 180], [30, -40], clamp)}px ${interpolate(frame, [0, 180], [20, -30], clamp)}px`,
        }}
      >
        <Ghost x={-150} y={470} w={330} h={500} r={-6} />
        <Ghost x={900} y={330} w={320} h={470} r={5} />
        <Ghost x={880} y={1480} w={340} h={400} r={-4} />
        <Ghost x={-120} y={1540} w={300} h={340} r={5} />
      </AbsoluteFill>
      <CameraMovement at={[0, 40, 75, 134]} scale={[0.96, 1, 1.06, 1.09]} y={[0, 0, 26, 36]} origin="50% 45%">
        <div
          style={{
            position: "absolute",
            left: (1080 - CARD_W) / 2,
            top: CARD_TOP,
            translate: `0 ${(1 - enter) * 1000}px`,
            rotate: `${interpolate(enter, [0, 1], [8, -1.2])}deg`,
            scale: String(1 - cardAway * 0.18),
            opacity: 1 - cardAway,
          }}
        >
          <DatingProfileCard photo="hero" width={CARD_W} photoHeight={820} brightness={bright} />
        </div>
      </CameraMovement>
      <KineticTypography
        text={"OUT OF ALL\nTHE PROFILES..."}
        at={72}
        mode="mask"
        exitAt={96}
        exitDuration={10}
        size={92}
        tracking={0.03}
        style={{ ...TEXT, textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}
      />
      <KineticTypography
        text={"SOMEHOW,\nI FOUND YOU."}
        at={108}
        mode="mask"
        exitAt={131}
        size={92}
        tracking={0.03}
        accent={{ lines: [1], color: COLORS.red, italic: true }}
        style={{ ...TEXT, textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}
      />
      {/* the match: solid burgundy floods out from the card */}
      <AbsoluteFill style={{ backgroundColor: COLORS.burgundy, clipPath: `circle(${wipe * 1500}px at 50% 50%)` }} />
      <MatchReveal at={140} photo="hero" />
    </AbsoluteFill>
  );
};
