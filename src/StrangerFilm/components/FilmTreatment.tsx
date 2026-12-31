import type React from "react";
import { AbsoluteFill } from "remotion";
import { FilmGrain } from "./FilmGrain";
import { LightLeak } from "./LightLeak";

type Leak = {
  from: number;
  duration: number;
  side: "left" | "right" | "top";
  strength?: number;
  color?: string;
};

// The global "digital cinema" finish: fine grain, drifting light leaks and a gentle
// vignette. Clean, not vintage: no sepia, scratches or flicker. All deterministic.
export const FilmTreatment: React.FC<{
  readonly children: React.ReactNode;
  readonly grain?: number;
  readonly leaks?: Leak[];
}> = ({ children, grain = 0.07, leaks = [] }) => (
  <AbsoluteFill style={{ backgroundColor: "#0B0A16", overflow: "hidden" }}>
    {children}
    {leaks.map((l) => (
      <LightLeak key={l.from} {...l} />
    ))}
    <FilmGrain amount={grain} />
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 60%, rgba(5,4,12,0.5) 100%)",
      }}
    />
  </AbsoluteFill>
);
