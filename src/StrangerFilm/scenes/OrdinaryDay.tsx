import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { KineticText } from "../components/KineticText";
import { clamp, COLORS, EASE, EASE_IN_OUT, FONTS } from "../config";

const SCREEN_W = 820;
const SCREEN_H = 1080;

// A fictional, monochrome social feed (no real app UI): bars and blocks only.
const Feed: React.FC<{ readonly scroll: number }> = ({ scroll }) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      right: 40,
      top: 120,
      translate: `0 ${-scroll}px`,
      display: "flex",
      flexDirection: "column",
      gap: 34,
    }}
  >
    {Array.from({ length: 7 }).map((_, i) => (
      <div
        key={i}
        style={{
          borderRadius: 18,
          backgroundColor: "#22272b",
          padding: 22,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#353b40" }} />
          <div style={{ width: 160 + (i % 3) * 50, height: 12, borderRadius: 6, backgroundColor: "#3a4045" }} />
        </div>
        <div style={{ height: i % 2 ? 300 : 220, borderRadius: 12, backgroundColor: "#2b3135" }} />
        <div style={{ width: `${55 + (i % 4) * 10}%`, height: 11, borderRadius: 6, backgroundColor: "#353b40" }} />
      </div>
    ))}
  </div>
);

// SCENE 02 - The ordinary digital world (150-329). An old monitor in a dark room.
export const OrdinaryDay: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], clamp);

  // CRT power-on: a line, then the full picture.
  const crtY = interpolate(frame, [4, 18], [0.004, 1], { ...clamp, easing: EASE });
  const crtX = interpolate(frame, [0, 6], [0.2, 1], { ...clamp, easing: EASE });
  const flash = interpolate(frame, [10, 18, 34], [0, 0.28, 0], clamp);
  const scanY = interpolate(frame, [12, 48], [-10, 110], clamp);
  const scroll = interpolate(frame, [18, 120], [0, 760], { ...clamp, easing: EASE_IN_OUT });
  const feedDim = interpolate(frame, [26, 40, 140, 160], [0.75, 0.32, 0.32, 0.22], clamp);

  // Camera: slow push on the monitor, then towards the notification.
  const scale =
    interpolate(frame, [0, 140], [0.9, 1], { ...clamp, easing: EASE_IN_OUT }) *
    interpolate(frame, [140, 196], [1, 1.22], { ...clamp, easing: EASE_IN_OUT });
  const shift = interpolate(frame, [140, 196], [0, 1], { ...clamp, easing: EASE_IN_OUT });

  // Notification dot (110-140) and card (140+).
  const dot = interpolate(frame, [110, 118], [0, 1], { ...clamp, easing: EASE });
  const ring = ((frame - 110) % 26) / 26;
  const card = interpolate(frame, [142, 158], [0, 1], { ...clamp, easing: EASE });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0b0b", opacity: fadeIn }}>
      <AbsoluteFill
        style={{
          scale: String(scale),
          translate: `${-shift * 150}px ${shift * 260}px`,
        }}
      >
        {/* screen light spilling into the room */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 55% 40% at 50% 47%, rgba(150,170,185,${0.14 * crtY}) 0%, transparent 70%)`,
          }}
        />
        {/* desk edge */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1560,
            height: 360,
            background: "linear-gradient(180deg, #17140f 0%, #0b0a08 60%)",
            boxShadow: `0 -1px 0 rgba(160,170,180,${0.12 * crtY})`,
          }}
        />
        {/* monitor body */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 880,
            translate: "-50% -50%",
            padding: "44px 40px 80px",
            borderRadius: 34,
            background: "linear-gradient(180deg, #232120 0%, #181716 100%)",
            boxShadow: "0 40px 120px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: SCREEN_W,
              height: SCREEN_H,
              borderRadius: 16,
              overflow: "hidden",
              backgroundColor: "#060707",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, #1b1f22 0%, #141719 100%)",
                scale: `${crtX} ${crtY}`,
              }}
            >
              <div style={{ position: "absolute", inset: 0, opacity: feedDim }}>
                {/* top bar */}
                <div
                  style={{
                    position: "absolute",
                    left: 40,
                    right: 40,
                    top: 40,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ width: 120, height: 14, borderRadius: 7, backgroundColor: "#3a4045" }} />
                  <div style={{ display: "flex", gap: 18 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 9, border: "2px solid #3a4045" }} />
                    <div style={{ width: 30, height: 30, borderRadius: 15, border: "2px solid #3a4045" }} />
                  </div>
                </div>
                <Feed scroll={scroll} />
              </div>
              {/* the notification dot sits on the top-bar heart icon */}
              <div style={{ position: "absolute", right: 34, top: 32, opacity: dot }}>
                <div
                  style={{
                    position: "absolute",
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: COLORS.red,
                    scale: String(dot),
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 9 - 20,
                    top: 9 - 20,
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    border: `2px solid ${COLORS.red}`,
                    opacity: frame >= 110 ? (1 - ring) * 0.7 : 0,
                    scale: String(0.4 + ring * 1.1),
                  }}
                />
              </div>
              {/* text on the screen */}
              <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
                <KineticText
                  text="AN ORDINARY DAY."
                  at={30}
                  mode="mask"
                  exitAt={66}
                  exitDuration={8}
                  font="sans"
                  size={50}
                  weight={600}
                  tracking={0.16}
                  color={COLORS.softWhite}
                  style={{ position: "absolute" }}
                />
                <KineticText
                  text={"NOTHING PARTICULARLY\nINTERESTING."}
                  at={72}
                  mode="type"
                  stagger={1.1}
                  exitAt={138}
                  exitDuration={10}
                  font="sans"
                  size={38}
                  weight={500}
                  tracking={0.14}
                  lineHeight={1.4}
                  color={COLORS.grey}
                  style={{ position: "absolute" }}
                />
              </AbsoluteFill>
              {/* notification card: from the top-right, soft blur settling */}
              <div
                style={{
                  position: "absolute",
                  right: 36,
                  top: 92,
                  width: 560,
                  padding: "26px 28px",
                  borderRadius: 22,
                  backgroundColor: "rgba(40,44,48,0.96)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
                  display: "flex",
                  gap: 22,
                  alignItems: "center",
                  opacity: card,
                  translate: `${(1 - card) * 90}px ${(1 - card) * -70}px`,
                  filter: `blur(${(1 - card) * 10}px)`,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    background: `radial-gradient(circle at 35% 35%, ${COLORS.amber}, ${COLORS.brown})`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 22,
                      fontWeight: 600,
                      letterSpacing: "0.24em",
                      color: COLORS.softWhite,
                    }}
                  >
                    NEW NOTIFICATION
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ width: 220, height: 10, borderRadius: 5, backgroundColor: "#4a5156" }} />
                    <div
                      style={{
                        fontFamily: FONTS.sans,
                        fontSize: 17,
                        letterSpacing: "0.12em",
                        color: COLORS.grey,
                      }}
                    >
                      NOW
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* scanline pass + power-on flash + glass */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${scanY}%`,
                height: 70,
                background: "linear-gradient(180deg, transparent, rgba(220,235,245,0.10), transparent)",
              }}
            />
            <div style={{ position: "absolute", inset: 0, backgroundColor: "#dfe9ee", opacity: flash }} />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "repeating-linear-gradient(180deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 1px, transparent 1px, transparent 4px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 16,
                boxShadow: "inset 0 0 90px rgba(0,0,0,0.7)",
                background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 40%)",
              }}
            />
          </div>
          {/* power LED */}
          <div
            style={{
              position: "absolute",
              right: 70,
              bottom: 34,
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: COLORS.amber,
              opacity: 0.25 + crtY * 0.6,
              boxShadow: `0 0 10px ${COLORS.amber}`,
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
