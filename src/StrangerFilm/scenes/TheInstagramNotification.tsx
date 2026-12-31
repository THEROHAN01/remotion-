import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { GradientBackground } from "../components/GradientBackground";
import { InstagramNotification } from "../components/InstagramNotification";
import { KineticTypography } from "../components/KineticTypography";
import { PHONE_H, PHONE_W, PhoneMockup } from "../components/PhoneMockup";
import { clamp, COLORS, EASE, EASE_IN, EASE_IN_OUT, FONTS } from "../config";

const RING = `linear-gradient(225deg, ${COLORS.purple}, ${COLORS.pink} 60%, ${COLORS.yellow})`;

// Instagram-inspired feed: original layout, generic shapes, no real UI or messages.
const SocialScreen: React.FC<{ readonly drift: number }> = ({ drift }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #160e2a 0%, #0d0a18 100%)" }}>
    <div style={{ position: "absolute", left: 34, right: 34, top: 92, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 700, letterSpacing: "0.2em", color: COLORS.white }}>INSTAGRAM</div>
      <div style={{ display: "flex", gap: 18 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, border: "2px solid rgba(247,241,255,0.7)" }} />
        <div style={{ width: 38, height: 38, borderRadius: 19, border: "2px solid rgba(247,241,255,0.7)" }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 170, translate: `0 ${-drift}px` }}>
      <div style={{ display: "flex", gap: 22, padding: "0 30px" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 100, height: 100, flexShrink: 0, borderRadius: 50, padding: 4, background: i < 3 ? RING : "rgba(247,241,255,0.2)" }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 46, padding: 4, backgroundColor: "#120c22" }}>
              {i === 0 ? (
                <CinematicPhotoFrame photo="hero" radius={42} tint={0.05} style={{ width: "100%", height: "100%" }} />
              ) : (
                <div style={{ width: "100%", height: "100%", borderRadius: 42, background: `radial-gradient(circle at 40% 35%, ${i % 2 ? COLORS.lavender : COLORS.pink}88, #2a1d44)` }} />
              )}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 34, padding: "0 30px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 54, height: 54, borderRadius: 27, background: RING }} />
        <div style={{ width: 180, height: 14, borderRadius: 7, backgroundColor: "rgba(247,241,255,0.5)" }} />
      </div>
      <div style={{ marginTop: 20, height: 560, background: `radial-gradient(circle at 30% 30%, ${COLORS.pink}77 0%, transparent 45%), radial-gradient(circle at 75% 70%, ${COLORS.lavender}88 0%, transparent 50%), #24183d` }} />
      <div style={{ padding: "24px 30px", display: "flex", gap: 22 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 40, height: 40, borderRadius: 12, border: "2px solid rgba(247,241,255,0.7)" }} />
        ))}
      </div>
      <div style={{ padding: "0 30px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ width: 340, height: 13, borderRadius: 7, backgroundColor: "rgba(247,241,255,0.4)" }} />
        <div style={{ width: 240, height: 13, borderRadius: 7, backgroundColor: "rgba(247,241,255,0.2)" }} />
      </div>
    </div>
  </AbsoluteFill>
);

// SCENE 03 - The Instagram notification (330-539). The match contracts into a point
// of light, the world tunnels through purple-pink, and a familiar feed lights up
// with the notification that started everything.
export const TheInstagramNotification: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 8], [0, 1], clamp);
  const contract = interpolate(frame, [4, 40], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const tunnel = interpolate(frame, [36, 96], [0, 1], clamp);
  const toInsta = interpolate(frame, [44, 84], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const flare = interpolate(frame, [36, 60, 92], [0, 1, 0], clamp);
  const phoneIn = spring({ frame: frame - 78, fps, config: { damping: 20, stiffness: 90, mass: 1 } });
  const notify = spring({ frame: frame - 125, fps, config: { damping: 17, stiffness: 120, mass: 0.8 } });
  const dock = interpolate(frame, [150, 178], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const out = interpolate(frame, [194, 214], [0, 1], { ...clamp, easing: EASE_IN });

  // the match card shrinking to a point at the centre
  const cardSize = interpolate(contract, [0, 1], [190, 120]);
  const cardX = interpolate(contract, [0, 1], [463, 540]);
  const cardY = interpolate(contract, [0, 1], [1215, 960]);

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <GradientBackground mood="match" />
      <GradientBackground mood="insta" opacity={toInsta} />

      {/* the match screen folding in towards the centre */}
      <AbsoluteFill
        style={{
          transformOrigin: "50% 50%",
          scale: String(1 - contract * 0.85),
          opacity: 1 - contract,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 600,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: FONTS.serif,
            fontSize: 190,
            fontWeight: 600,
            fontStyle: "italic",
            letterSpacing: "0.01em",
            lineHeight: 0.95,
            color: COLORS.white,
            whiteSpace: "pre",
            textShadow: "0 10px 60px rgba(90,10,120,0.45)",
          }}
        >
          {"IT'S A\nMATCH."}
        </div>
        <div
          style={{
            position: "absolute",
            top: 1120,
            left: 522,
            width: 190,
            height: 190,
            borderRadius: 95,
            border: `5px solid ${COLORS.white}`,
            background: `radial-gradient(circle at 35% 30%, ${COLORS.lavender}, ${COLORS.purple})`,
          }}
        />
      </AbsoluteFill>
      {frame < 70 ? (
        <div
          style={{
            position: "absolute",
            left: cardX,
            top: cardY,
            translate: "-50% -50%",
            opacity: interpolate(frame, [48, 66], [1, 0], clamp),
            scale: String(interpolate(frame, [40, 66], [1, 0.3], { ...clamp, easing: EASE_IN })),
            filter: `drop-shadow(0 0 ${30 + contract * 60}px ${COLORS.pink})`,
          }}
        >
          <CinematicPhotoFrame
            photo="hero"
            radius={cardSize / 2}
            tint={0.08}
            style={{ width: cardSize - 10, height: cardSize - 10, border: `5px solid ${COLORS.white}`, borderRadius: cardSize / 2 + 5 }}
          />
        </div>
      ) : null}

      {/* the tunnel: rounded frames rushing outwards, rotating */}
      {tunnel > 0 && tunnel < 1
        ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const p = (tunnel * 1.6 + i / 7) % 1;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 520,
                  height: 860,
                  translate: "-50% -50%",
                  borderRadius: 90,
                  border: `3px solid ${i % 2 ? COLORS.pink : COLORS.lavender}`,
                  opacity: Math.sin(p * Math.PI) * 0.7 * Math.sin(tunnel * Math.PI),
                  scale: String(0.1 + p * p * 3.2),
                  rotate: `${p * 40 - 20 + i * 4}deg`,
                }}
              />
            );
          })
        : null}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1400,
          height: 1400,
          translate: "-50% -50%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.white} 0%, ${COLORS.pink} 18%, ${COLORS.purple} 40%, transparent 68%)`,
          opacity: flare * 0.9,
          scale: String(interpolate(frame, [36, 92], [0.05, 2.2], { ...clamp, easing: EASE })),
          mixBlendMode: "screen",
        }}
      />

      {/* the familiar feed */}
      <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
        <CameraMovement
          at={[78, 125, 150, 190, 226]}
          scale={[0.55, 0.84, 0.84, 0.72, 0.7]}
          y={[260, 70, 70, 400, 440]}
          rotateY={[24, 6, 4, 0, 0]}
          rotateX={[12, 4, 4, 10, 12]}
          rotateZ={[-8, -1, -1, 0, 0]}
        >
          <div
            style={{
              position: "absolute",
              left: (1080 - PHONE_W) / 2,
              top: (1920 - PHONE_H) / 2,
              opacity: interpolate(phoneIn, [0, 0.5], [0, 1], clamp),
            }}
          >
            <PhoneMockup glow={0.8}>
              <SocialScreen drift={interpolate(frame, [90, 210], [0, 90], clamp)} />
            </PhoneMockup>
          </div>
        </CameraMovement>
        <div
          style={{
            position: "absolute",
            left: 90,
            top: interpolate(dock, [0, 1], [250, 760]),
            scale: String(1 - dock * 0.16),
            opacity: frame >= 125 ? 1 : 0,
          }}
        >
          <InstagramNotification enter={notify} />
        </div>
        <KineticTypography text="AND THEN..." at={150} mode="fade" exitAt={176} font="sans" size={40} weight={600} tracking={0.4} trackingFrom={0.7} color={COLORS.lavender} style={{ position: "absolute", top: 380, left: 0, right: 0 }} />
        <KineticTypography
          text={"WE STARTED\nTALKING."}
          at={180}
          mode="mask"
          duration={18}
          size={150}
          tracking={0.01}
          lineHeight={0.95}
          accent={{ lines: [1], color: COLORS.pink, italic: true }}
          style={{ position: "absolute", top: 270, left: 0, right: 0, textShadow: "0 10px 60px rgba(20,5,40,0.6)" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
