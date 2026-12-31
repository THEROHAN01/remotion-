import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FilmStrip } from "../components/FilmStrip";
import { KineticText } from "../components/KineticText";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

const LINE = { position: "absolute", top: 760, left: 60, right: 60 } as const;

// SCENE 06 - The reality check (1020-1139). Back to the dark: an empty strip
// tracks past while the honest lines appear one at a time.
export const RealityCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const track = interpolate(frame, [0, 136], [-200, -1100], { ...clamp, easing: EASE_IN_OUT });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black, opacity: fadeIn }}>
      <div
        style={{
          position: "absolute",
          left: track,
          top: 1080,
          opacity: 0.55,
          rotate: "-2deg",
        }}
      >
        <FilmStrip count={8} frameWidth={340} frameHeight={440} gap={26} startNumber={1} />
      </div>
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, transparent 50%, rgba(16,16,16,0.5) 100%)",
        }}
      />
      <KineticText text="NO SHARED MEMORIES YET." at={6} mode="fade" exitAt={28} exitDuration={8} font="sans" size={36} weight={500} tracking={0.22} color={COLORS.ivory} style={LINE} />
      <KineticText text="NO FIRST MEETING." at={34} mode="fade" exitAt={54} exitDuration={8} font="sans" size={36} weight={500} tracking={0.22} color={COLORS.ivory} style={LINE} />
      <KineticText text="NO IDEA WHAT HAPPENS NEXT." at={60} mode="fade" exitAt={80} exitDuration={8} font="sans" size={36} weight={500} tracking={0.22} color={COLORS.ivory} style={LINE} />
      <KineticText
        text="AND THAT'S OKAY."
        at={86}
        mode="fade"
        duration={20}
        exitAt={110}
        exitDuration={12}
        size={96}
        weight={500}
        tracking={0.08}
        trackingFrom={0.16}
        color={COLORS.cream}
        style={{ ...LINE, top: 730 }}
      />
    </AbsoluteFill>
  );
};
