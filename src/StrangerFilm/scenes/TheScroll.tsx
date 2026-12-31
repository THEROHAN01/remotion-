import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { GradientBackground } from "../components/GradientBackground";
import { KineticTypography } from "../components/KineticTypography";
import { PHONE_H, PHONE_W, PhoneMockup } from "../components/PhoneMockup";
import { clamp, COLORS, EASE, EASE_IN_OUT, FONTS } from "../config";

const SCREEN_W = PHONE_W - 32;

// Generic profile in the feed: abstract gradient "photo" (nobody real) + placeholder lines.
const FeedCard: React.FC<{ readonly hue: string; readonly children?: React.ReactNode }> = ({ hue, children }) => (
  <div style={{ borderRadius: 30, overflow: "hidden", backgroundColor: "rgba(247,241,255,0.06)", border: "1px solid rgba(247,241,255,0.08)" }}>
    <div style={{ position: "relative", height: 560, background: children ? undefined : `radial-gradient(circle at 50% 38%, ${hue}aa 0%, ${hue}33 28%, #1a1430 70%)` }}>
      {children}
    </div>
    <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ width: 200, height: 16, borderRadius: 8, backgroundColor: "rgba(247,241,255,0.45)" }} />
      <div style={{ width: 300, height: 12, borderRadius: 6, backgroundColor: "rgba(247,241,255,0.18)" }} />
    </div>
  </div>
);

// SCENE 01 - The scroll (0-149). A phone in midnight-purple space wakes up on a
// dating app; an ordinary scroll, until one profile starts to come into view.
export const TheScroll: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seed = interpolate(frame, [0, 15, 30], [0, 1, 0], clamp);
  const emerge = spring({ frame: frame - 15, fps, config: { damping: 22, stiffness: 70, mass: 1 } });
  const screenOn = interpolate(frame, [30, 44], [0, 1], { ...clamp, easing: EASE });
  const splash = interpolate(frame, [36, 50, 62, 72], [0, 1, 1, 0], clamp);
  const feedIn = interpolate(frame, [72, 88], [0, 1], { ...clamp, easing: EASE });
  const scroll =
    interpolate(frame, [80, 118], [0, 420], { ...clamp, easing: EASE_IN_OUT }) +
    interpolate(frame, [120, 166], [0, 1040], { ...clamp, easing: EASE_IN_OUT });
  const dimPhone = interpolate(frame, [84, 96, 114, 124], [0, 0.45, 0.45, 0], clamp);

  return (
    <AbsoluteFill>
      <GradientBackground mood="midnight" opacity={interpolate(frame, [10, 50], [0, 1], clamp)} />
      {/* the first light: a tiny purple point that becomes the phone's glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 260,
          height: 260,
          translate: "-50% -50%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.white} 0%, ${COLORS.purple} 18%, transparent 60%)`,
          opacity: seed,
          scale: String(interpolate(frame, [0, 15, 30], [0.05, 0.4, 1.4], clamp)),
        }}
      />
      <CameraMovement
        at={[0, 40, 150, 166]}
        rotateX={[26, 20, 11, 8]}
        rotateY={[-16, -12, -6, -4]}
        scale={[0.9, 0.94, 1.03, 1.2]}
        y={[60, 30, 0, -40]}
      >
        <div
          style={{
            position: "absolute",
            left: (1080 - PHONE_W) / 2,
            top: (1920 - PHONE_H) / 2,
            opacity: interpolate(emerge, [0, 0.6], [0, 1], clamp),
            scale: String(0.92 + emerge * 0.08),
          }}
        >
          <PhoneMockup screenOn={screenOn} glow={0.35 + emerge * 0.4}>
            <AbsoluteFill style={{ background: `linear-gradient(180deg, #1b1233 0%, ${COLORS.midnight} 100%)` }} />
            {/* splash: app identity */}
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: splash, translate: `0 ${(1 - splash) * -20}px` }}>
              <div style={{ fontFamily: FONTS.serif, fontSize: 96, fontWeight: 600, letterSpacing: "0.22em", color: COLORS.white, marginRight: "-0.22em" }}>
                HINGE
              </div>
              <div style={{ marginTop: 18, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 500, letterSpacing: "0.08em", color: COLORS.lavender }}>
                Designed to be deleted.
              </div>
            </AbsoluteFill>
            {/* feed */}
            <AbsoluteFill style={{ opacity: feedIn }}>
              <div style={{ position: "absolute", left: 32, right: 32, top: 92, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: FONTS.sans, fontSize: 34, fontWeight: 700, color: COLORS.white }}>Discover</div>
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ width: 90, height: 40, borderRadius: 20, border: "1.5px solid rgba(185,162,255,0.5)" }} />
                  <div style={{ width: 40, height: 40, borderRadius: 20, border: "1.5px solid rgba(185,162,255,0.5)" }} />
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  width: SCREEN_W - 56,
                  top: 170,
                  translate: `0 ${-scroll}px`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 30,
                }}
              >
                <FeedCard hue={COLORS.lavender} />
                <FeedCard hue={COLORS.purple} />
                <FeedCard hue={COLORS.lavender}>
                  <CinematicPhotoFrame photo="hero" radius={0} tint={0.1} style={{ position: "absolute", inset: 0 }} />
                </FeedCard>
              </div>
            </AbsoluteFill>
            <AbsoluteFill style={{ backgroundColor: COLORS.midnight, opacity: dimPhone }} />
          </PhoneMockup>
        </div>
      </CameraMovement>
      <KineticTypography
        text={"JUST ANOTHER\nDAY."}
        at={86}
        mode="words"
        stagger={4}
        duration={18}
        exitAt={118}
        exitDuration={10}
        size={124}
        weight={500}
        tracking={0.02}
        lineHeight={0.95}
        accent={{ lines: [1], color: COLORS.lavender, italic: true }}
        style={{ position: "absolute", top: 760, left: 0, right: 0, textShadow: "0 10px 60px rgba(5,3,15,0.8)" }}
      />
    </AbsoluteFill>
  );
};
