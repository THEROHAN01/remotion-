import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraMovement } from "../components/CameraMovement";
import { GradientBackground } from "../components/GradientBackground";
import { KineticTypography } from "../components/KineticTypography";
import { clamp, COLORS, EASE_IN_OUT } from "../config";
import { EmptyFrame } from "./TheRealityCheck";

const CENTER = { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, display: "flex", flexDirection: "column", justifyContent: "center" } as const;

// SCENE 07 - The next chapter (1170-1349). The empty frame fills with lavender, pink
// and soft yellow light as the camera moves in. It stays empty: the story isn't written.
export const TheNextChapter: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const dream = interpolate(frame, [20, 120], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const light = interpolate(frame, [10, 110], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const toBlack = interpolate(frame, [158, 180], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <GradientBackground mood="midnight" />
      <GradientBackground mood="dream" opacity={dream * 0.85} />
      <CameraMovement at={[0, 180]} scale={[1, 1.28]} rotateX={[8, 0]} y={[30, 0]}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <EmptyFrame
            glow={0.4 + light * 0.6}
            fill={
              <AbsoluteFill
                style={{
                  opacity: light,
                  background: `radial-gradient(ellipse 70% 55% at 50% 50%, ${COLORS.yellow}ee 0%, ${COLORS.pink}aa 40%, ${COLORS.lavender}88 70%, ${COLORS.purple}44 100%)`,
                }}
              />
            }
          />
        </AbsoluteFill>
      </CameraMovement>
      {/* type sits outside the camera so it stays crisp and still */}
      <AbsoluteFill>
        <KineticTypography text="BUT..." at={14} mode="fade" exitAt={40} exitDuration={8} font="sans" size={40} weight={600} tracking={0.5} trackingFrom={0.8} style={CENTER} />
        <KineticTypography
          text={"I THINK THIS\nCOULD BE A\nNICE STORY."}
          at={44}
          mode="words"
          stagger={3}
          duration={18}
          exitAt={96}
          exitDuration={10}
          size={90}
          weight={600}
          tracking={0.02}
          lineHeight={1.02}
          color={COLORS.midnight}
          accent={{ lines: [2], color: "#6a1fb0", italic: true }}
          style={CENTER}
        />
        <div style={{ ...CENTER, gap: 26 }}>
          <KineticTypography text="TO BE CONTINUED..." at={102} mode="chars" stagger={1.3} duration={18} size={78} weight={600} italic tracking={0.02} color={COLORS.midnight} />
          <KineticTypography text="NEXT CHAPTER: TBD." at={126} mode="fade" font="sans" size={26} weight={700} tracking={0.36} trackingFrom={0.6} color="#4a2a7a" />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: toBlack }} />
    </AbsoluteFill>
  );
};
