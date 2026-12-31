import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CinematicBackground } from "../components/CinematicBackground";
import { KineticText } from "../components/KineticText";
import { PhotoFrame } from "../components/PhotoFrame";
import { clamp, COLORS, EASE, EASE_IN_OUT, type PhotoKey } from "../config";

const TEXT = { position: "absolute", top: 250, left: 70, right: 70 } as const;

// A floating print with a thin dark film border.
const Print: React.FC<{
  readonly photo: PhotoKey;
  readonly w: number;
  readonly h: number;
  readonly reveal: number;
  readonly style: React.CSSProperties;
}> = ({ photo, w, h, reveal, style }) => (
  <div
    style={{
      position: "absolute",
      padding: 14,
      backgroundColor: "#15110e",
      borderRadius: 6,
      boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
      opacity: interpolate(reveal, [0, 0.5], [0, 1], clamp),
      ...style,
    }}
  >
    <PhotoFrame photo={photo} reveal={reveal} style={{ width: w, height: h, borderRadius: 3 }} />
  </div>
);

// SCENE 05 - The realisation (780-1019). Warm, still and intimate: photographs
// at three depths, a slow push-in, and the most breathing room in the film.
export const Realisation: React.FC = () => {
  const frame = useCurrentFrame();
  const sceneIn = interpolate(frame, [6, 26], [0, 1], clamp);
  // film burn: a hot spot blooming out and burning away
  const burnScale = interpolate(frame, [0, 34], [0.15, 4], { ...clamp, easing: EASE });
  const burnAlpha = interpolate(frame, [0, 10, 22, 40], [0, 0.8, 0.7, 0], clamp);

  const mids = interpolate(frame, [36, 80], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const hero = interpolate(frame, [80, 120], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const dim = interpolate(frame, [170, 239], [0, 0.32], { ...clamp, easing: EASE_IN_OUT });
  const t = interpolate(frame, [0, 256], [0, 1], { ...clamp, easing: EASE_IN_OUT });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: sceneIn }}>
        <AbsoluteFill style={{ scale: String(1 + t * 0.04) }}>
          <CinematicBackground dim={dim} />
          <PhotoFrame
            photo="hero"
            reveal={1}
            blur={26}
            style={{ position: "absolute", inset: -60, opacity: 0.22 * (1 - dim), mixBlendMode: "soft-light" }}
          />
        </AbsoluteFill>
        {/* midground, slower */}
        <AbsoluteFill style={{ scale: String(1 + t * 0.06), translate: `${t * -10}px 0` }}>
          <Print photo="candid" w={290} h={360} reveal={mids} style={{ left: 76, top: 610, rotate: `${-6 + t * 1.5}deg` }} />
          <Print photo="additional" w={280} h={350} reveal={mids} style={{ left: 716, top: 1250, rotate: `${5 - t * 1.5}deg` }} />
        </AbsoluteFill>
        {/* foreground, faster: the large photograph */}
        <AbsoluteFill style={{ scale: String(1 + t * 0.1), translate: `0 ${t * -16}px` }}>
          <Print
            photo="portrait"
            w={680}
            h={880}
            reveal={hero}
            style={{ left: 186, top: 650, rotate: `${-1 + t}deg` }}
          />
        </AbsoluteFill>
        {/* keep the text area readable */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(16,10,8,0.82) 0%, rgba(16,10,8,0.55) 24%, transparent 36%)",
          }}
        />
        <KineticText text="IT'S FUNNY, ISN'T IT?" at={40} mode="mask" exitAt={78} size={72} italic weight={500} tracking={0.04} style={TEXT} />
        <KineticText text="WE HAVEN'T EVEN MET..." at={82} mode="mask" exitAt={118} size={70} weight={500} tracking={0.05} style={TEXT} />
        <KineticText
          text={"YET I SOMEHOW\nLOOK FORWARD TO\nOUR CONVERSATIONS."}
          at={124}
          mode="mask"
          duration={20}
          exitAt={240}
          exitDuration={14}
          size={66}
          weight={500}
          tracking={0.05}
          lineHeight={1.08}
          style={TEXT}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          opacity: burnAlpha,
          background: `radial-gradient(circle at 68% 58%, #fff6e2 0%, #ffcf8a ${8 * burnScale}%, ${COLORS.red} ${18 * burnScale}%, transparent ${30 * burnScale}%)`,
        }}
      />
    </AbsoluteFill>
  );
};
