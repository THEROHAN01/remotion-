import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { GradientBackground } from "../components/GradientBackground";
import { KineticTypography } from "../components/KineticTypography";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

const TEXT = { position: "absolute", top: 236, left: 50, right: 50 } as const;

// SCENE 05 - The unexpected part (780-1019). The interface is gone: a photographic
// space, one large print and smaller ones behind it, slow parallax, soft light.
export const TheUnexpectedPart: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 22], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const t = interpolate(frame, [0, 256], [0, 1], clamp);
  const backs = interpolate(frame, [30, 70], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const dim = interpolate(frame, [215, 256], [0, 0.6], clamp);

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <GradientBackground mood="dusk" />
      {/* photographic atmosphere: the hero image, huge and out of focus */}
      <CinematicPhotoFrame
        photo="hero"
        blur={34}
        radius={0}
        tint={0.3}
        style={{ position: "absolute", inset: -80, opacity: 0.4, scale: String(1.1 + t * 0.06) }}
      />
      {/* back layer: two smaller prints, slowest */}
      <CameraMovement at={[0, 256]} scale={[1.02, 1.07]} x={[10, -16]} y={[0, -10]}>
        <div style={{ position: "absolute", left: 30, top: 480, rotate: `${-8 + t * 2}deg`, opacity: backs, translate: `${(1 - backs) * -60}px 0` }}>
          <CinematicPhotoFrame photo="candid" variant="print" radius={4} style={{ width: 280, height: 350 }} />
        </div>
        <div style={{ position: "absolute", left: 780, top: 1340, rotate: `${7 - t * 2}deg`, opacity: backs, translate: `${(1 - backs) * 60}px 0` }}>
          <CinematicPhotoFrame photo="additional" variant="print" radius={4} style={{ width: 260, height: 330 }} />
        </div>
      </CameraMovement>
      {/* front: the large photograph, pushing in faster than the back layer */}
      <CameraMovement at={[0, 30, 256]} scale={[1.18, 1.02, 1.1]} y={[60, 0, -24]} origin="50% 62%">
        <div style={{ position: "absolute", left: 130, top: 680, rotate: `${-1.5 + t * 1.5}deg` }}>
          <CinematicPhotoFrame photo="portrait" variant="print" radius={6} tint={0.12} style={{ width: 820, height: 1080 }} />
        </div>
      </CameraMovement>
      {/* readable sky for the words */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(14,9,28,0.85) 0%, rgba(14,9,28,0.6) 22%, rgba(14,9,28,0) 32%)",
        }}
      />
      <KineticTypography text="IT'S FUNNY, ISN'T IT?" at={24} mode="mask" exitAt={70} size={84} italic tracking={0.02} color={COLORS.lavender} style={TEXT} />
      <KineticTypography text="WE HAVEN'T EVEN MET..." at={80} mode="mask" exitAt={122} size={84} tracking={0.03} style={TEXT} />
      <KineticTypography
        text={"YET I SOMEHOW\nLOOK FORWARD TO\nOUR CONVERSATIONS."}
        at={132}
        mode="mask"
        duration={20}
        exitAt={246}
        exitDuration={12}
        size={76}
        weight={500}
        tracking={0.02}
        lineHeight={1.02}
        accent={{ lines: [1], color: COLORS.pink, italic: true }}
        style={{ ...TEXT, textShadow: "0 6px 40px rgba(10,5,25,0.6)" }}
      />
      <AbsoluteFill style={{ backgroundColor: COLORS.midnight, opacity: dim }} />
    </AbsoluteFill>
  );
};
