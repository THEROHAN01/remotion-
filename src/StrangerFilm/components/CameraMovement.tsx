import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, EASE_IN_OUT } from "../config";

type Track = readonly number[];

// A virtual camera: keyframed scale, translation and 3D rotation over `at` (frames in
// the parent's timeline). Every track must have the same length as `at`. Eased in-out
// between keys, so moves feel like a dolly rather than a tween.
export const CameraMovement: React.FC<{
  readonly at: Track;
  readonly scale?: Track;
  readonly x?: Track;
  readonly y?: Track;
  readonly rotateX?: Track;
  readonly rotateY?: Track;
  readonly rotateZ?: Track;
  readonly perspective?: number;
  readonly origin?: string;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({
  at,
  scale,
  x,
  y,
  rotateX,
  rotateY,
  rotateZ,
  perspective = 1800,
  origin = "50% 50%",
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const v = (track: Track | undefined, fallback: number) =>
    track ? interpolate(frame, at as number[], track as number[], { ...clamp, easing: EASE_IN_OUT }) : fallback;
  return (
    <AbsoluteFill style={{ perspective, ...style }}>
      <AbsoluteFill
        style={{
          transformOrigin: origin,
          transformStyle: "preserve-3d",
          transform: `translate3d(${v(x, 0)}px, ${v(y, 0)}px, 0) rotateX(${v(rotateX, 0)}deg) rotateY(${v(rotateY, 0)}deg) rotateZ(${v(rotateZ, 0)}deg) scale(${v(scale, 1)})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
