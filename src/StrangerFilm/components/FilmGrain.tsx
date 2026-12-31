import type React from "react";
import {
  AbsoluteFill,
  Img,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";

const GRAIN_FILES = [0, 1, 2, 3].map((i) =>
  staticFile(`stranger/textures/grain-${i}.jpg`),
);

// Pre-generated grain, one of four textures per 2 frames, jittered so it never repeats visibly.
export const FilmGrain: React.FC<{ readonly amount: number }> = ({
  amount,
}) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const which = Math.floor(random(`grain-pick-${step}`) * 4);
  const dx = -random(`grain-x-${step}`) * 190;
  const dy = -random(`grain-y-${step}`) * 170;
  return (
    <AbsoluteFill
      style={{ mixBlendMode: "overlay", opacity: amount, pointerEvents: "none" }}
    >
      {GRAIN_FILES.map((src, i) => (
        <Img
          key={src}
          src={src}
          style={{
            position: "absolute",
            left: dx,
            top: dy,
            width: 1280,
            height: 2100,
            opacity: i === which ? 1 : 0,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
