import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ChatBubble, TypingIndicator } from "../components/ChatBubble";
import { KineticText } from "../components/KineticText";
import { PhotoFrame } from "../components/PhotoFrame";
import { clamp, COLORS, EASE, EASE_IN_OUT, FONTS } from "../config";

const headline = { position: "absolute", top: 290, left: 90, right: 90 } as const;

// SCENE 04 - The conversation (540-779). Abstract messages (no invented words),
// a timestamp, a polaroid, and the interface slowly warming up.
export const Conversation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const warmth = interpolate(frame, [40, 200], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const chatOut = interpolate(frame, [206, 232], [1, 0], { ...clamp, easing: EASE });
  const polaroid = spring({ frame: frame - 82, fps, config: { damping: 20, stiffness: 90, mass: 1 } });
  const toCentre = interpolate(frame, [206, 256], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const stamp = interpolate(frame, [86, 98], [0, 1], { ...clamp, easing: EASE });
  const note = interpolate(frame, [104, 124], [0, 1], { ...clamp, easing: EASE });

  // the key sentence: line one rises, line two is revealed beneath it
  const l1 = interpolate(frame, [170, 186], [0, 1], { ...clamp, easing: EASE });
  const rise = interpolate(frame, [184, 202], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const l2 = interpolate(frame, [190, 208], [0, 1], { ...clamp, easing: EASE });

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      {/* warm paper */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 90% 70% at 40% 40%, #2a2420 0%, #1a1715 55%, #121010 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.05,
          background:
            "repeating-linear-gradient(0deg, #f2e9d8 0px, #f2e9d8 1px, transparent 1px, transparent 64px)",
        }}
      />

      {/* background layer: the chat, moving slowest */}
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 600,
          display: "flex",
          flexDirection: "column",
          gap: 30,
          opacity: chatOut,
          translate: `0 ${-frame * 0.18 - (1 - chatOut) * 30}px`,
        }}
      >
        <ChatBubble side="left" at={6} lines={[0.9, 0.55]} label="MESSAGE RECEIVED" warmth={warmth} />
        <ChatBubble side="right" at={44} lines={[0.8]} label="REPLY SENT" warmth={warmth} width={440} />
        <div style={{ minHeight: 70 }}>
          {frame < 80 ? <TypingIndicator at={54} until={78} /> : null}
          {frame >= 80 ? (
            <>
              <div
                style={{
                  textAlign: "center",
                  fontFamily: FONTS.sans,
                  fontSize: 19,
                  letterSpacing: "0.3em",
                  color: COLORS.grey,
                  opacity: stamp * 0.8,
                  marginBottom: 24,
                }}
              >
                1:12 AM
              </div>
              <ChatBubble side="left" at={84} lines={[0.7]} label="MESSAGE RECEIVED" warmth={warmth} width={380} />
            </>
          ) : null}
        </div>
        {frame >= 100 ? (
          <ChatBubble side="right" at={100} lines={[0.95, 0.6]} label="REPLY SENT" warmth={warmth} width={500} />
        ) : null}
      </div>

      {/* foreground: polaroid, moving fastest; it stays as the chat fades */}
      <div
        style={{
          position: "absolute",
          left: interpolate(toCentre, [0, 1], [560, 340]),
          top: interpolate(toCentre, [0, 1], [1040, 760]),
          padding: "22px 22px 86px",
          backgroundColor: "#efe6d6",
          boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
          rotate: `${interpolate(polaroid, [0, 1], [16, 6]) - toCentre * 4}deg`,
          translate: `${(1 - polaroid) * 520}px ${(1 - polaroid) * 360 - frame * 0.35}px`,
          opacity: interpolate(polaroid, [0, 0.4], [0, 1], clamp),
        }}
      >
        <PhotoFrame photo="candid" reveal={interpolate(frame, [92, 130], [0.35, 1], clamp)} style={{ width: 400, height: 440 }} />
        <div
          style={{
            position: "absolute",
            left: 30,
            bottom: 22,
            fontFamily: FONTS.hand,
            fontSize: 40,
            color: "#5b4636",
            rotate: "-2deg",
            opacity: note * chatOut,
            clipPath: `inset(0 ${(1 - note) * 100}% 0 0)`,
          }}
        >
          a stranger, at first
        </div>
      </div>

      {/* headlines */}
      <KineticText text="ONE MESSAGE." at={4} mode="mask" exitAt={36} exitDuration={8} size={96} weight={500} tracking={0.06} align="left" style={headline} />
      <KineticText text="THEN ANOTHER." at={42} mode="mask" exitAt={78} exitDuration={8} size={96} weight={500} tracking={0.06} align="left" style={headline} />
      <KineticText text="AND SUDDENLY..." at={122} mode="chars" stagger={1.6} exitAt={164} exitDuration={8} size={96} weight={500} italic tracking={0.04} align="left" style={headline} />
      <div
        style={{
          ...headline,
          fontFamily: FONTS.serif,
          fontWeight: 500,
          fontSize: 62,
          whiteSpace: "nowrap",
          letterSpacing: "0.04em",
          lineHeight: 1.1,
          color: COLORS.cream,
          opacity: interpolate(frame, [232, 250], [1, 0], clamp),
        }}
      >
        <div style={{ overflow: "hidden", translate: `0 ${(1 - rise) * 50}px` }}>
          <div style={{ translate: `0 ${(1 - l1) * 110}%` }}>TALKING TO YOU BECAME</div>
        </div>
        <div style={{ overflow: "hidden", translate: `0 ${(1 - rise) * 50}px` }}>
          <div style={{ translate: `0 ${(1 - l2) * 110}%`, color: COLORS.amber, fontStyle: "italic" }}>
            A PART OF MY DAY.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
