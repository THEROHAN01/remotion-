import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ProjectorOverlay } from "../components/ProjectorOverlay";
import { KineticText } from "../components/KineticText";
import { clamp, COLORS, EASE, EASE_IN_OUT } from "../config";

// SCENE 01 - An ordinary day (0-149). A projector beam opens on black and the
// credits appear inside it.
export const OpeningCredits: React.FC = () => {
  const frame = useCurrentFrame();
  // 12-30: a thin line of light; 30-55: it opens into the projection area.
  const beamW = interpolate(frame, [12, 30], [40, 900], { ...clamp, easing: EASE });
  const beamH = interpolate(frame, [12, 30, 55], [0, 3, 1180], {
    ...clamp,
    easing: EASE_IN_OUT,
  });
  const intensity =
    interpolate(frame, [12, 30, 55], [0, 0.7, 0.36], clamp) *
    interpolate(frame, [125, 165], [1, 0.25], clamp);
  const borderIn = interpolate(frame, [40, 75], [0, 1], { ...clamp, easing: EASE });
  // the camera creeps forward for the whole scene
  const push = interpolate(frame, [0, 166], [1, 1.05], { ...clamp, easing: EASE_IN_OUT });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black, scale: String(push) }}>
      <ProjectorOverlay
        width={beamW}
        height={beamH}
        intensity={intensity}
        dust={interpolate(frame, [35, 60], [0, 1], clamp)}
      />
      {/* thin cinematic border drawn around the screen */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 900 - 60,
          height: 1180 - 60,
          translate: "-50% -50%",
          border: `1px solid ${COLORS.ivory}`,
          opacity: borderIn * 0.35 * interpolate(frame, [125, 160], [1, 0], clamp),
          clipPath: `inset(0 ${(1 - borderIn) * 50}% 0 ${(1 - borderIn) * 50}%)`,
        }}
      />
      <AbsoluteFill
        style={{ justifyContent: "center", alignItems: "center" }}
      >
        <KineticText
          text="A SHORT FILM"
          at={55}
          exitAt={92}
          exitDuration={10}
          size={64}
          weight={500}
          tracking={0.28}
          stagger={2}
          duration={18}
          color={COLORS.ivory}
          style={{
            position: "absolute",
            textShadow: "0 2px 24px rgba(20,12,6,0.7)",
          }}
        />
        <KineticText
          text="BASED ON AN UNEXPECTED STORY"
          at={100}
          mode="fade"
          exitAt={125}
          exitDuration={16}
          font="sans"
          size={24}
          weight={500}
          tracking={0.42}
          trackingFrom={0.6}
          color={COLORS.ivory}
          style={{ position: "absolute", textShadow: "0 2px 18px rgba(20,12,6,0.8)" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
