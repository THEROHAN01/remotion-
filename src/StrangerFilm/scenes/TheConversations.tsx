import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { GradientBackground } from "../components/GradientBackground";
import { KineticTypography } from "../components/KineticTypography";
import { MessageBubble, TypingIndicator } from "../components/MessageBubble";
import { clamp, COLORS, EASE, EASE_IN, EASE_IN_OUT, FONTS } from "../config";

const HEAD = { position: "absolute", top: 240, left: 80, right: 80 } as const;

// SCENE 04 - The conversations (540-779). Messages arrive at three depths, photos
// float between them, and the scene settles into the line that matters.
export const TheConversations: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const settle = interpolate(frame, [158, 178], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const zoomThrough = interpolate(frame, [228, 256], [0, 1], { ...clamp, easing: EASE_IN });
  const card1 = spring({ frame: frame - 66, fps, config: { damping: 18, stiffness: 70, mass: 1.1 } });
  const card2 = spring({ frame: frame - 92, fps, config: { damping: 18, stiffness: 70, mass: 1.1 } });
  const stamp = interpolate(frame, [82, 94], [0, 1], { ...clamp, easing: EASE });

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <GradientBackground mood="chat" />
      <AbsoluteFill
        style={{
          opacity: 1 - zoomThrough,
          scale: String(1 + zoomThrough * 0.8),
          filter: settle > 0 ? `blur(${settle * 5 + zoomThrough * 10}px)` : undefined,
        }}
      >
        <CameraMovement at={[0, 240]} rotateY={[6, -5]} rotateX={[3, -2]} scale={[1, 1.06]}>
          {/* far layer: soft, blurred messages drifting */}
          <AbsoluteFill style={{ translate: `0 ${-frame * 0.12}px` }}>
            <MessageBubble side="right" at={2} depth={2} lines={[0.8, 0.5]} width={460} style={{ right: -40, top: 480 }} />
            <MessageBubble side="left" at={14} depth={2} lines={[0.7]} width={420} style={{ left: -60, top: 1660 }} />
            <MessageBubble side="right" at={30} depth={2} lines={[0.9, 0.6]} width={440} style={{ right: -50, top: 1560 }} />
            <MessageBubble side="left" at={50} depth={2} lines={[0.6]} width={380} style={{ left: -40, top: 560 }} />
          </AbsoluteFill>
          {/* floating photographs between the layers */}
          <div
            style={{
              position: "absolute",
              left: 700,
              top: 440,
              rotate: `${interpolate(card1, [0, 1], [18, 7])}deg`,
              translate: `${(1 - card1) * 400}px ${-frame * 0.3}px`,
              opacity: interpolate(card1, [0, 0.4], [0, 1], clamp),
            }}
          >
            <CinematicPhotoFrame photo="candid" variant="glass" radius={22} style={{ width: 290, height: 350 }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 70,
              top: 1360,
              rotate: `${interpolate(card2, [0, 1], [-16, -6])}deg`,
              translate: `${(1 - card2) * -400}px ${-frame * 0.22}px`,
              opacity: interpolate(card2, [0, 0.4], [0, 1], clamp) * 0.9,
              filter: "blur(1.5px)",
            }}
          >
            <CinematicPhotoFrame photo="additional" variant="glass" radius={20} style={{ width: 250, height: 300 }} />
          </div>
          {/* front layer: the conversation, alternating sides */}
          <AbsoluteFill style={{ translate: `0 ${-frame * 0.2}px` }}>
            <MessageBubble side="left" at={4} lines={[0.9, 0.55]} label="MESSAGE RECEIVED" style={{ left: 80, top: 720 }} />
            <MessageBubble side="right" at={42} lines={[0.75]} label="REPLY SENT" width={460} style={{ right: 80, top: 920 }} />
            <TypingIndicator at={54} until={80} style={{ left: 80, top: 1100 }} />
            <div
              style={{
                position: "absolute",
                top: 1080,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: FONTS.sans,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.3em",
                color: COLORS.muted,
                opacity: stamp,
              }}
            >
              1:12 AM
            </div>
            <MessageBubble side="left" at={84} lines={[0.65]} label="MESSAGE RECEIVED" width={400} style={{ left: 80, top: 1130 }} />
            <MessageBubble side="right" at={100} lines={[0.95, 0.6]} label="REPLY SENT" width={500} style={{ right: 80, top: 1300 }} />
            <MessageBubble side="left" at={114} lines={[0.5]} width={300} style={{ left: 80, top: 1500 }} />
          </AbsoluteFill>
        </CameraMovement>
      </AbsoluteFill>
      {/* the line that matters, in front of everything */}
      <AbsoluteFill style={{ backgroundColor: COLORS.midnight, opacity: settle * 0.5 * (1 - zoomThrough) }} />
      <KineticTypography text="ONE MESSAGE." at={12} mode="mask" exitAt={36} exitDuration={8} size={104} tracking={0.02} align="left" style={HEAD} />
      <KineticTypography text="THEN ANOTHER." at={42} mode="mask" exitAt={78} exitDuration={8} size={104} tracking={0.02} align="left" style={HEAD} />
      <KineticTypography text="AND SUDDENLY..." at={118} mode="chars" stagger={1.5} exitAt={156} exitDuration={10} size={104} italic tracking={0.01} align="left" color={COLORS.lavender} style={HEAD} />
      <AbsoluteFill style={{ opacity: 1 - zoomThrough, scale: String(1 + zoomThrough * 0.3) }}>
        <KineticTypography
          text={"TALKING TO YOU\nBECAME A"}
          at={164}
          mode="words"
          stagger={3}
          size={72}
          tracking={0.06}
          lineHeight={1.1}
          style={{ position: "absolute", top: 600, left: 0, right: 0 }}
        />
        <KineticTypography
          text={"PART OF\nMY DAY."}
          at={182}
          mode="pop"
          stagger={1.6}
          duration={18}
          size={200}
          weight={600}
          italic
          tracking={0}
          lineHeight={0.9}
          color={COLORS.pink}
          style={{ position: "absolute", top: 800, left: 0, right: 0, textShadow: `0 0 60px rgba(255,95,207,0.45), 0 10px 40px rgba(10,3,25,0.6)` }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
