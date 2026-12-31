import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { KineticTypography } from "../components/KineticTypography";
import { MessageBubble, TypingIndicator } from "../components/MessageBubble";
import { clamp, COLORS, EASE, EASE_IN, EASE_IN_OUT, FONTS } from "../config";

const HEAD = { position: "absolute", top: 240, left: 80, right: 80 } as const;

// One blooming hole of a film burn: a hot cream core with a faded-red rim.
// A film effect layered on top, not a background.
const BurnSpot: React.FC<{ readonly x: number; readonly y: number; readonly p: number; readonly size: number }> = ({ x, y, p, size }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size * 0.8,
        translate: "-50% -50%",
        borderRadius: "50%",
        scale: String(0.05 + p * 2.6),
        rotate: "-14deg",
        background: `radial-gradient(ellipse, #fff8ea 0%, ${COLORS.cream} 34%, ${COLORS.red} 58%, ${COLORS.burgundy}88 70%, transparent 76%)`,
        mixBlendMode: "screen",
        opacity: interpolate(p, [0, 0.15, 1], [0, 1, 1], clamp),
      }}
    />
  );

// SCENE 04 - The conversations (540-779). Placeholder messages arrive at two depths,
// two small prints drop in between them, and everything settles behind the line
// that matters. Leaves through a film burn.
export const TheConversations: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const settle = interpolate(frame, [156, 178], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const print1 = spring({ frame: frame - 66, fps, config: { damping: 18, stiffness: 80, mass: 1 } });
  const print2 = spring({ frame: frame - 92, fps, config: { damping: 18, stiffness: 80, mass: 1 } });
  const stamp = interpolate(frame, [82, 94], [0, 1], { ...clamp, easing: EASE });
  const band = interpolate(frame, [176, 198], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  // film burn out: three spots bloom and merge, then the frame overexposes to cream
  const burn = (d: number) => interpolate(frame, [214 + d, 238 + d], [0, 1], { ...clamp, easing: EASE_IN });
  const flash = interpolate(frame, [228, 242, 256], [0, 0.6, 0.7], clamp);
  const push = interpolate(frame, [0, 256], [1, 1.06], { ...clamp, easing: EASE_IN_OUT });

  return (
    <AbsoluteFill style={{ opacity: fadeIn, backgroundColor: COLORS.ink }}>
      {/* the interface: a slow push-in, parallax between layers */}
      <AbsoluteFill
        style={{
          scale: String(push),
          filter: settle > 0 ? `blur(${settle * 4}px)` : undefined,
        }}
      >
        {/* far layer */}
        <AbsoluteFill style={{ translate: `0 ${-frame * 0.1}px` }}>
          <MessageBubble side="right" at={2} depth={2} lines={[0.8, 0.5]} width={460} style={{ right: -40, top: 470 }} />
          <MessageBubble side="left" at={20} depth={2} lines={[0.7]} width={420} style={{ left: -60, top: 1640 }} />
          <MessageBubble side="right" at={36} depth={2} lines={[0.9, 0.6]} width={440} style={{ right: -50, top: 1560 }} />
          <MessageBubble side="left" at={56} depth={2} lines={[0.6]} width={380} style={{ left: -40, top: 560 }} />
        </AbsoluteFill>
        {/* prints dropped between the layers */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 420,
            rotate: `${interpolate(print1, [0, 1], [18, 7])}deg`,
            translate: `${(1 - print1) * 420}px ${-frame * 0.28}px`,
            opacity: interpolate(print1, [0, 0.4], [0, 1], clamp),
          }}
        >
          <CinematicPhotoFrame photo="candid" variant="polaroid" style={{ width: 270, height: 300 }}>
            <div
              style={{
                position: "absolute",
                left: 22,
                bottom: 20,
                fontFamily: FONTS.hand,
                fontSize: 34,
                color: COLORS.brown,
                rotate: "-2deg",
                opacity: interpolate(frame, [96, 112], [0, 1], clamp),
              }}
            >
              a stranger, at first
            </div>
          </CinematicPhotoFrame>
        </div>
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 1330,
            rotate: `${interpolate(print2, [0, 1], [-16, -6])}deg`,
            translate: `${(1 - print2) * -420}px ${-frame * 0.2}px`,
            opacity: interpolate(print2, [0, 0.4], [0, 1], clamp),
          }}
        >
          <CinematicPhotoFrame photo="additional" variant="polaroid" style={{ width: 230, height: 260 }} />
        </div>
        {/* front layer: the conversation */}
        <AbsoluteFill style={{ translate: `0 ${-frame * 0.18}px` }}>
          <MessageBubble side="left" at={4} lines={[0.9, 0.55]} label="MESSAGE RECEIVED" style={{ left: 80, top: 720 }} />
          <MessageBubble side="right" at={42} lines={[0.75]} label="REPLY SENT" width={460} style={{ right: 80, top: 910 }} />
          <TypingIndicator at={54} until={80} style={{ left: 80, top: 1090 }} />
          <div
            style={{
              position: "absolute",
              top: 1076,
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: FONTS.sans,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "0.3em",
              color: COLORS.beige,
              opacity: stamp,
            }}
          >
            1:12 AM
          </div>
          <MessageBubble side="left" at={84} lines={[0.65]} label="MESSAGE RECEIVED" width={400} style={{ left: 80, top: 1120 }} />
          <MessageBubble side="right" at={100} lines={[0.95, 0.6]} label="REPLY SENT" width={500} style={{ right: 80, top: 1290 }} />
          <MessageBubble side="right" at={114} lines={[0.5]} width={300} style={{ right: 80, top: 1480 }} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* headlines */}
      <KineticTypography text="ONE MESSAGE." at={12} mode="mask" exitAt={36} exitDuration={8} size={104} tracking={0.02} align="left" style={HEAD} />
      <KineticTypography text="THEN ANOTHER." at={42} mode="mask" exitAt={78} exitDuration={8} size={104} tracking={0.02} align="left" style={HEAD} />
      <KineticTypography
        text="AND SUDDENLY..."
        at={118}
        mode="chars"
        stagger={1.5}
        exitAt={154}
        exitDuration={10}
        size={104}
        italic
        tracking={0.01}
        align="left"
        color={COLORS.beige}
        style={HEAD}
      />

      {/* the line that matters */}
      <AbsoluteFill style={{ backgroundColor: COLORS.ink, opacity: settle * 0.62 }} />
      <KineticTypography
        text={"TALKING TO YOU\nBECAME A"}
        at={164}
        mode="chars"
        stagger={0.9}
        size={70}
        tracking={0.08}
        trackingFrom={0.2}
        lineHeight={1.12}
        style={{ position: "absolute", top: 600, left: 0, right: 0 }}
      />
      {/* burgundy band wiping in behind the big phrase */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 800,
          height: 420,
          backgroundColor: COLORS.burgundy,
          transformOrigin: "0% 50%",
          scale: `${band} 1`,
        }}
      />
      <KineticTypography
        text={"PART OF\nMY DAY."}
        at={182}
        mode="mask"
        duration={20}
        size={190}
        weight={600}
        italic
        tracking={0.01}
        lineHeight={0.98}
        style={{ position: "absolute", top: 812, left: 0, right: 0 }}
      />

      {/* film burn hand-over to the photographs */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <BurnSpot x={760} y={620} size={700} p={burn(0)} />
        <BurnSpot x={300} y={1300} size={600} p={burn(6)} />
        <BurnSpot x={620} y={1000} size={800} p={burn(12)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: COLORS.cream, opacity: flash, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ backgroundColor: COLORS.cream, opacity: interpolate(frame, [244, 256], [0, 0.45], { ...clamp, easing: EASE_IN }) }} />
    </AbsoluteFill>
  );
};
