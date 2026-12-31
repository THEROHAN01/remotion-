import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, COLORS, EASE, type PhotoKey } from "../config";
import { CinematicPhotoFrame } from "./CinematicPhotoFrame";
import { KineticTypography } from "./KineticTypography";

// The match moment, starting at `at`: light waves expand from behind the type,
// "IT'S A MATCH." pops in letter by letter and two circles meet underneath.
export const MatchReveal: React.FC<{ readonly at: number; readonly photo: PhotoKey }> = ({ at, photo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;
  if (local < 0) return null;
  const meet = spring({ frame: local - 18, fps, config: { damping: 16, stiffness: 110, mass: 0.9 } });
  return (
    <AbsoluteFill>
      {/* expanding circular light waves */}
      {[0, 10, 20].map((d) => {
        const p = interpolate(local - d, [0, 50], [0, 1], { ...clamp, easing: EASE });
        return (
          <div
            key={d}
            style={{
              position: "absolute",
              left: "50%",
              top: 820,
              width: 1400,
              height: 1400,
              translate: "-50% -50%",
              borderRadius: "50%",
              border: `2px solid ${COLORS.white}`,
              opacity: (1 - p) * 0.5 * (local >= d ? 1 : 0),
              scale: String(0.1 + p * 1.1),
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 820,
          width: 1200,
          height: 1200,
          translate: "-50% -50%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.white}66 0%, ${COLORS.pink}33 30%, transparent 65%)`,
          opacity: interpolate(local, [0, 8, 60], [0, 1, 0.55], clamp),
          scale: String(interpolate(local, [0, 30], [0.3, 1], { ...clamp, easing: EASE })),
        }}
      />
      <KineticTypography
        text={"IT'S A\nMATCH."}
        at={at + 4}
        mode="pop"
        stagger={2}
        duration={16}
        size={190}
        weight={600}
        italic
        tracking={0.01}
        lineHeight={0.95}
        style={{ position: "absolute", top: 600, left: 0, right: 0, textShadow: "0 10px 60px rgba(90,10,120,0.45)" }}
      />
      {/* two circles meeting */}
      <div
        style={{
          position: "absolute",
          top: 1120,
          left: "50%",
          translate: "-50% 0",
          display: "flex",
          opacity: interpolate(meet, [0, 0.4], [0, 1], clamp),
        }}
      >
        <div style={{ translate: `${(1 - meet) * -160}px 0`, zIndex: 2 }}>
          <CinematicPhotoFrame
            photo={photo}
            radius={90}
            tint={0.08}
            style={{ width: 180, height: 180, border: `5px solid ${COLORS.white}`, borderRadius: 95, boxShadow: "0 20px 50px rgba(40,0,60,0.4)" }}
          />
        </div>
        <div
          style={{
            width: 190,
            height: 190,
            marginLeft: -36,
            borderRadius: 95,
            border: `5px solid ${COLORS.white}`,
            background: `radial-gradient(circle at 35% 30%, ${COLORS.lavender}, ${COLORS.purple})`,
            boxShadow: "0 20px 50px rgba(40,0,60,0.4)",
            translate: `${(1 - meet) * 160}px 0`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
