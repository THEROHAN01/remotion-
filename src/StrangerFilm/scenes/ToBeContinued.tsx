import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FilmFrame } from "../components/FilmFrame";
import { KineticText } from "../components/KineticText";
import { clamp, COLORS, EASE_IN_OUT } from "../config";

// SCENE 07 - To be continued (1140-1259). One empty frame, warm light developing
// inside it, the camera moving in. It stays empty: the story isn't written yet.
export const ToBeContinued: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);
  const zoom = interpolate(frame, [0, 120], [1, 1.32], { ...clamp, easing: EASE_IN_OUT });
  const light = interpolate(frame, [10, 100], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const toBlack = interpolate(frame, [105, 119], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black, opacity: fadeIn }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", scale: String(zoom) }}>
        <div style={{ padding: "60px 26px", backgroundColor: "#15110e", borderRadius: 8 }}>
          <FilmFrame width={620} height={800} glow={light * 0.5}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                opacity: light,
                background: `radial-gradient(ellipse 70% 60% at 50% 45%, #c98f58 0%, ${COLORS.brown}bb 35%, #3a281c66 65%, transparent 90%)`,
              }}
            />
          </FilmFrame>
        </div>
      </AbsoluteFill>
      {/* text sits outside the zoom so it stays crisp and still */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <KineticText text="BUT..." at={12} mode="fade" exitAt={28} exitDuration={8} font="sans" size={30} weight={500} tracking={0.5} color={COLORS.ivory} style={{ position: "absolute" }} />
        <KineticText
          text={"I THINK THIS COULD BE\nA NICE STORY."}
          at={30}
          mode="fade"
          duration={18}
          exitAt={58}
          exitDuration={10}
          size={70}
          weight={500}
          tracking={0.06}
          trackingFrom={0.2}
          color={COLORS.cream}
          style={{ position: "absolute", textShadow: "0 2px 24px rgba(30,15,5,0.7)" }}
        />
        <KineticText
          text="TO BE CONTINUED..."
          at={62}
          mode="chars"
          stagger={1.4}
          duration={18}
          size={84}
          weight={600}
          italic
          tracking={0.06}
          color={COLORS.cream}
          style={{ position: "absolute", top: 860, textShadow: "0 2px 24px rgba(30,15,5,0.7)" }}
        />
        <KineticText
          text="NEXT CHAPTER: TBD."
          at={86}
          mode="fade"
          font="sans"
          size={24}
          weight={600}
          tracking={0.36}
          color={COLORS.ivory}
          style={{ position: "absolute", top: 1000 }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: toBlack }} />
    </AbsoluteFill>
  );
};
