import type React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { COLORS } from "../config";
import { FilmGrain } from "./FilmGrain";
import { LightLeak } from "./LightLeak";

type Leak = {
  from: number;
  duration: number;
  side: "left" | "right" | "top";
  strength?: number;
};

// Dust specks: a handful per frame at most, positions from fixed seeds.
const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  const specks = [0, 1, 2, 3, 4].filter(
    (i) => random(`dust-on-${frame}-${i}`) > 0.72,
  );
  return (
    <>
      {specks.map((i) => {
        const s = 2 + random(`dust-s-${frame}-${i}`) * 5;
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
              opacity: light ? 0.32 : 0.45,
            }}
          />
        );
      })}
    </>
  );
};

// Rare thin vertical scratches that hold for a few frames, like real damaged stock.
const Scratches: React.FC = () => {
  const frame = useCurrentFrame();
  const block = Math.floor(frame / 4);
  if (random(`scratch-on-${block}`) < 0.86) return null;
  const x = 8 + random(`scratch-x-${block}`) * 84;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x + (frame % 4) * 0.05}%`,
        top: `${random(`scratch-t-${block}`) * 30}%`,
        width: 1.5,
        height: `${40 + random(`scratch-l-${block}`) * 60}%`,
        backgroundColor: COLORS.cream,
        opacity: 0.16,
      }}
    />
  );
};

// The global analogue layer: gate weave on the picture, then grain, dust, scratches,
// flicker, halation, light leaks and a vignette on top. All deterministic.
export const FilmTreatment: React.FC<{
  readonly children: React.ReactNode;
  readonly grain?: number;
  readonly leaks?: Leak[];
}> = ({ children, grain = 0.16, leaks = [] }) => {
  const frame = useCurrentFrame();
  const weaveX = Math.sin(frame * 0.37) * 0.9 + Math.sin(frame * 1.13) * 0.4;
  const weaveY = Math.sin(frame * 0.29 + 1) * 1.1 + Math.sin(frame * 0.91) * 0.4;
  const flicker = random(`flicker-${Math.floor(frame / 2)}`) * 0.045;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black, overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${weaveX}px ${weaveY}px` }}>
        {children}
      </AbsoluteFill>
      {leaks.map((l) => (
        <LightLeak key={l.from} {...l} />
      ))}
      {/* halation: a soft warm lift in the highlights */}
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          opacity: 0.06,
          background: `radial-gradient(ellipse 70% 50% at 50% 45%, ${COLORS.amber} 0%, transparent 70%)`,
        }}
      />
      <FilmGrain amount={grain} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Dust />
        <Scratches />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: flicker }} />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
