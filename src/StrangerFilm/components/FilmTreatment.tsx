import type React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { COLORS } from "../config";
import { FilmGrain } from "./FilmGrain";
import { LightLeak } from "./LightLeak";

type Leak = { from: number; duration: number; side: "left" | "right" | "top"; strength?: number };

// Dust: at most a few specks a frame, fixed seeds.
const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  const specks = [0, 1, 2, 3].filter((i) => random(`dust-on-${frame}-${i}`) > 0.78);
  return (
    <>
      {specks.map((i) => {
        const s = 2 + random(`dust-s-${frame}-${i}`) * 4;
        const light = random(`dust-c-${frame}-${i}`) > 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${random(`dust-x-${frame}-${i}`) * 100}%`,
              top: `${random(`dust-y-${frame}-${i}`) * 100}%`,
              width: s,
              height: s * (0.6 + random(`dust-h-${frame}-${i}`) * 0.8),
              borderRadius: "50%",
              backgroundColor: light ? COLORS.cream : "#000",
              opacity: light ? 0.28 : 0.4,
            }}
          />
        );
      })}
    </>
  );
};

// Rare hairline scratches that hold for a few frames.
const Scratches: React.FC = () => {
  const frame = useCurrentFrame();
  const block = Math.floor(frame / 4);
  if (random(`scratch-on-${block}`) < 0.88) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: `${8 + random(`scratch-x-${block}`) * 84 + (frame % 4) * 0.05}%`,
        top: `${random(`scratch-t-${block}`) * 30}%`,
        width: 1.5,
        height: `${40 + random(`scratch-l-${block}`) * 60}%`,
        backgroundColor: COLORS.cream,
        opacity: 0.13,
      }}
    />
  );
};

// The restored-print finish: gentle gate weave on the picture, then 35mm grain, dust,
// hairline scratches, a whisper of exposure flicker, light leaks and a soft vignette.
// Restrained on purpose: it should read as a beautiful restoration, not damage.
export const FilmTreatment: React.FC<{
  readonly children: React.ReactNode;
  readonly grain?: number;
  readonly leaks?: Leak[];
}> = ({ children, grain = 0.13, leaks = [] }) => {
  const frame = useCurrentFrame();
  const weaveX = Math.sin(frame * 0.37) * 0.8 + Math.sin(frame * 1.13) * 0.35;
  const weaveY = Math.sin(frame * 0.29 + 1) * 1.0 + Math.sin(frame * 0.91) * 0.35;
  const flicker = random(`flicker-${Math.floor(frame / 2)}`) * 0.03;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${weaveX}px ${weaveY}px` }}>{children}</AbsoluteFill>
      {leaks.map((l) => (
        <LightLeak key={l.from} {...l} />
      ))}
      <FilmGrain amount={grain} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Dust />
        <Scratches />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: flicker }} />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 60%, rgba(0,0,0,0.45) 100%)" }}
      />
    </AbsoluteFill>
  );
};
