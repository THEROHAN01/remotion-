import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { KineticTypography } from "../components/KineticTypography";
import { PHONE_H, PHONE_W, PhoneMockup } from "../components/PhoneMockup";
import { ProjectorOverlay } from "../components/ProjectorOverlay";
import { clamp, COLORS, EASE, EASE_IN_OUT, FONTS } from "../config";

const SCREEN_W = PHONE_W - 32;

// A generic profile in the feed: solid abstract block (nobody real) + placeholder lines.
const FeedCard: React.FC<{ readonly tone: string; readonly children?: React.ReactNode }> = ({ tone, children }) => (
  <div style={{ borderRadius: 28, overflow: "hidden", backgroundColor: COLORS.ink, border: "1.5px solid rgba(231,216,192,0.22)" }}>
    <div style={{ position: "relative", height: 560, backgroundColor: tone }}>
      {children ?? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 150,
            width: 190,
            height: 190,
            translate: "-50% 0",
            borderRadius: "50%",
            backgroundColor: "rgba(231,216,192,0.08)",
          }}
        />
      )}
    </div>
    <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ width: 200, height: 16, borderRadius: 8, backgroundColor: COLORS.cream, opacity: 0.55 }} />
      <div style={{ width: 300, height: 12, borderRadius: 6, backgroundColor: COLORS.cream, opacity: 0.2 }} />
    </div>
  </div>
);

// SCENE 01 - Hinge (0-149). A projector beam opens on black; a phone wakes inside it
// on a dating app; an ordinary scroll, until one profile comes into view.
export const TheHinge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // projector beam: a line of light, then the projection area
  const beamW = interpolate(frame, [12, 26], [40, 980], { ...clamp, easing: EASE });
  const beamH = interpolate(frame, [12, 26, 44], [0, 3, 1700], { ...clamp, easing: EASE_IN_OUT });
  const beamI =
    interpolate(frame, [12, 26, 44], [0, 0.6, 0.3], clamp) * interpolate(frame, [70, 120], [1, 0.55], clamp);

  const emerge = spring({ frame: frame - 28, fps, config: { damping: 22, stiffness: 70, mass: 1 } });
  const screenOn = interpolate(frame, [44, 54], [0, 1], { ...clamp, easing: EASE });
  const splash = interpolate(frame, [46, 56, 64, 74], [0, 1, 1, 0], clamp);
  const feedIn = interpolate(frame, [72, 86], [0, 1], { ...clamp, easing: EASE });
  const scroll =
    interpolate(frame, [80, 116], [0, 420], { ...clamp, easing: EASE_IN_OUT }) +
    interpolate(frame, [120, 160], [0, 1040], { ...clamp, easing: EASE_IN_OUT });
  const dimPhone = interpolate(frame, [84, 96, 114, 124], [0, 0.55, 0.55, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink }}>
      <ProjectorOverlay width={beamW} height={beamH} intensity={beamI} dust={interpolate(frame, [26, 50], [0, 1], clamp)} />
      <CameraMovement
        at={[0, 40, 150, 166]}
        rotateX={[8, 7, 4, 2]}
        rotateY={[-6, -5, -2, 0]}
        scale={[0.9, 0.93, 1.02, 1.18]}
        y={[50, 30, 0, -60]}
      >
        <div
          style={{
            position: "absolute",
            left: (1080 - PHONE_W) / 2,
            top: (1920 - PHONE_H) / 2,
            opacity: interpolate(emerge, [0, 0.6], [0, 1], clamp),
            scale: String(0.93 + emerge * 0.07),
          }}
        >
          <PhoneMockup screenOn={screenOn} glow={0.2 + emerge * 0.3}>
            <AbsoluteFill style={{ backgroundColor: COLORS.ink }} />
            {/* splash: app identity */}
            <AbsoluteFill
              style={{ justifyContent: "center", alignItems: "center", opacity: splash, translate: `0 ${(1 - splash) * -16}px` }}
            >
              <div
                style={{
                  fontFamily: FONTS.serif,
                  fontSize: 96,
                  fontWeight: 600,
                  letterSpacing: `${interpolate(frame, [46, 74], [0.34, 0.22], clamp)}em`,
                  marginRight: "-0.22em",
                  color: COLORS.cream,
                }}
              >
                HINGE
              </div>
              <div style={{ width: 60, height: 1.5, backgroundColor: COLORS.red, margin: "22px 0 20px" }} />
              <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 500, letterSpacing: "0.08em", color: COLORS.beige }}>
                Designed to be deleted.
              </div>
            </AbsoluteFill>
            {/* feed */}
            <AbsoluteFill style={{ opacity: feedIn }}>
              <div
                style={{
                  position: "absolute",
                  left: 32,
                  right: 32,
                  top: 92,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ fontFamily: FONTS.serif, fontSize: 42, fontWeight: 600, color: COLORS.cream }}>Discover</div>
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ width: 90, height: 40, borderRadius: 20, border: "1.5px solid rgba(231,216,192,0.45)" }} />
                  <div style={{ width: 40, height: 40, borderRadius: 20, border: "1.5px solid rgba(231,216,192,0.45)" }} />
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
                <FeedCard tone={COLORS.brown} />
                <FeedCard tone="#241a1a" />
                <FeedCard tone={COLORS.brown}>
                  <CinematicPhotoFrame photo="hero" radius={0} style={{ position: "absolute", inset: 0 }} />
                </FeedCard>
              </div>
            </AbsoluteFill>
            <AbsoluteFill style={{ backgroundColor: COLORS.ink, opacity: dimPhone }} />
          </PhoneMockup>
        </div>
      </CameraMovement>
      <KineticTypography
        text={"JUST ANOTHER\nDAY."}
        at={86}
        mode="chars"
        stagger={1.4}
        duration={16}
        exitAt={116}
        exitDuration={10}
        size={122}
        weight={500}
        tracking={0.03}
        lineHeight={0.98}
        accent={{ lines: [1], color: COLORS.red, italic: true }}
        style={{ position: "absolute", top: 780, left: 0, right: 0, textShadow: "0 8px 50px rgba(0,0,0,0.85)" }}
      />
    </AbsoluteFill>
  );
};
