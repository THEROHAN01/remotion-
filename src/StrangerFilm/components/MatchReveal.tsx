import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, COLORS, EASE, type PhotoKey } from "../config";
import { CinematicPhotoFrame } from "./CinematicPhotoFrame";
import { KineticTypography } from "./KineticTypography";

export const MATCH_CIRCLES_TOP = 1120;

// The match moment, starting at `at`: thin cream rings expand behind the type,
// "IT'S A MATCH." pops in letter by letter and two circles meet underneath
// (her photo and a solid burgundy disc). Background is the scene's job.
export const MatchReveal: React.FC<{ readonly at: number; readonly photo: PhotoKey }> = ({ at, photo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;
  if (local < 0) return null;
  const meet = spring({ frame: local - 18, fps, config: { damping: 16, stiffness: 110, mass: 0.9 } });
  return (
    <AbsoluteFill>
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
              border: `2px solid ${COLORS.cream}`,
              opacity: (1 - p) * 0.45 * (local >= d ? 1 : 0),
              scale: String(0.1 + p * 1.1),
            }}
          />
        );
      })}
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
        style={{ position: "absolute", top: 600, left: 0, right: 0 }}
      />
      <div
        style={{
          position: "absolute",
          top: MATCH_CIRCLES_TOP,
          left: "50%",
          translate: "-50% 0",
          display: "flex",
          opacity: interpolate(meet, [0, 0.4], [0, 1], clamp),
        }}
      >
        <div style={{ translate: `${(1 - meet) * -160}px 0`, zIndex: 2 }}>
          <CinematicPhotoFrame photo={photo} radius={90} style={{ width: 180, height: 180, border: `5px solid ${COLORS.cream}`, borderRadius: 95 }} />
        </div>
        <div
          style={{
            width: 190,
            height: 190,
            marginLeft: -36,
            borderRadius: 95,
            border: `5px solid ${COLORS.cream}`,
            backgroundColor: COLORS.burgundy,
            translate: `${(1 - meet) * 160}px 0`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
