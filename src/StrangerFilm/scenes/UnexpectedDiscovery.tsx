import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FilmStrip } from "../components/FilmStrip";
import { KineticText } from "../components/KineticText";
import { PhotoFrame } from "../components/PhotoFrame";
import { clamp, COLORS, EASE, EASE_IN, EASE_IN_OUT } from "../config";

const FRAME_W = 520;
const FRAME_H = 680;
const GAP = 30;
const COUNT = 7;
const TARGET = 3;
const TARGET_CENTER = GAP + TARGET * (FRAME_W + GAP) + FRAME_W / 2;

// Faint contact-sheet grid behind the strip.
const ContactSheet: React.FC<{ readonly opacity: number }> = ({ opacity }) => (
  <AbsoluteFill
    style={{
      opacity,
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gridTemplateRows: "repeat(5, 1fr)",
      gap: 36,
      padding: "120px 70px",
    }}
  >
    {Array.from({ length: 15 }).map((_, i) => (
      <div key={i} style={{ border: `1px solid ${COLORS.ivory}`, borderRadius: 4 }} />
    ))}
  </AbsoluteFill>
);

// SCENE 03 - The unexpected discovery (330-539). The notification opens into a
// contact sheet; a 35mm strip slides in and one empty frame develops her photo.
export const UnexpectedDiscovery: React.FC = () => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  // notification card expanding into the scene
  const open = interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: EASE });

  // strip travels in from the left and settles with the target frame centred
  const travel = interpolate(frame, [6, 82], [-3900, 540 - TARGET_CENTER], {
    ...clamp,
    easing: EASE,
  });
  const exitSlide = interpolate(frame, [204, 226], [0, -700], { ...clamp, easing: EASE_IN });
  const tilt = interpolate(frame, [6, 82], [-5, -1.5], { ...clamp, easing: EASE });
  const stripScale = interpolate(frame, [6, 82], [0.9, 1], { ...clamp, easing: EASE });
  const push = interpolate(frame, [40, 226], [1, 1.13], { ...clamp, easing: EASE_IN_OUT });
  const reveal = interpolate(frame, [80, 118], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const glow = interpolate(frame, [110, 160], [0, 0.6], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#12100e", opacity: fadeIn }}>
      <ContactSheet opacity={0.05 * open} />
      <AbsoluteFill style={{ scale: String(push) }}>
        <div
          style={{
            position: "absolute",
            left: travel + exitSlide,
            top: 960 - (FRAME_H + 108) / 2,
            rotate: `${tilt}deg`,
            scale: String(stripScale),
            transformOrigin: `${TARGET_CENTER}px 50%`,
          }}
        >
          <FilmStrip
            count={COUNT}
            frameWidth={FRAME_W}
            frameHeight={FRAME_H}
            gap={GAP}
            startNumber={21}
            glowIndex={TARGET}
            glow={glow}
            renderFrame={(i) =>
              i === TARGET ? (
                <PhotoFrame
                  photo="hero"
                  reveal={reveal}
                  style={{ position: "absolute", inset: 0 }}
                />
              ) : null
            }
          />
        </div>
      </AbsoluteFill>
      {/* the card blooming open, covering the cut from the monitor */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: interpolate(open, [0, 1], [640, 1300]),
          height: interpolate(open, [0, 1], [150, 2200]),
          translate: "-50% -50%",
          borderRadius: interpolate(open, [0, 1], [24, 0]),
          backgroundColor: "#2b2e31",
          opacity: 1 - open,
        }}
      />
      <KineticText
        text="AND THEN..."
        at={116}
        mode="fade"
        exitAt={204}
        font="sans"
        size={30}
        weight={500}
        tracking={0.42}
        trackingFrom={0.7}
        color={COLORS.ivory}
        style={{ position: "absolute", top: 360, left: 0, right: 0 }}
      />
      <KineticText
        text="YOU HAPPENED."
        at={150}
        mode="mask"
        duration={20}
        exitAt={206}
        size={124}
        weight={500}
        tracking={0.1}
        color={COLORS.cream}
        style={{
          position: "absolute",
          top: 1430,
          left: 0,
          right: 0,
          textShadow: "0 4px 40px rgba(0,0,0,0.7)",
        }}
      />
    </AbsoluteFill>
  );
};
