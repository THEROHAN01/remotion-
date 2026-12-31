import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { FilmStrip } from "../components/FilmStrip";
import { clamp, COLORS, EASE, EASE_IN, EASE_IN_OUT, FONTS, type PhotoKey } from "../config";

const FW = 660;
const FH = 860;
const GAP = 34;
const STRIP_KEYS: PhotoKey[] = ["candid", "hero", "portrait", "additional", "candid"];
const CENTER = 2;
const CENTER_X = GAP + CENTER * (FW + GAP) + FW / 2;
const STRIP_TOP = 960 - (FH + 108) / 2;

// The large print the centred strip frame grows into.
const BIG = { left: 70, top: 290, w: 940, h: 1300 };
const SMALL = { left: 540 - FW / 2, top: STRIP_TOP + 54, w: FW, h: FH };

const SHEET_KEYS: PhotoKey[] = ["hero", "portrait", "candid", "additional", "portrait", "hero", "candid", "additional", "hero"];

// SCENE 05 - Her photographs (780-989). The most visual section: a strip of large
// frames tracking past, the centre frame growing into a print that fills the screen with
// polaroids landing on top, then a pull-back to a marked-up contact sheet.
export const ThePhotographs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // burn-in from scene 4
  const fadeIn = interpolate(frame, [0, 18], [0, 1], clamp);
  const burn = interpolate(frame, [0, 6, 22], [0.42, 0.3, 0], clamp);

  // A: the strip tracks slowly right-to-left with the portrait arriving at centre
  const track = interpolate(frame, [0, 70], [540 - CENTER_X + 560, 540 - CENTER_X], { ...clamp, easing: EASE });
  const stripOut = interpolate(frame, [68, 92], [1, 0], clamp);

  // B: the centre frame grows into a near full-screen print, slow push-in
  const grow = interpolate(frame, [66, 98], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const push = interpolate(frame, [90, 160], [1, 1.06], clamp);
  const pol1 = spring({ frame: frame - 90, fps, config: { damping: 17, stiffness: 80, mass: 1 } });
  const pol2 = spring({ frame: frame - 102, fps, config: { damping: 17, stiffness: 80, mass: 1 } });
  const note = interpolate(frame, [118, 136], [0, 1], { ...clamp, easing: EASE });

  // C: pull back to the contact sheet, a print lands on top
  const pull = interpolate(frame, [140, 172], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const sheetIn = interpolate(frame, [150, 176], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const circle = interpolate(frame, [170, 196], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const topPrint = spring({ frame: frame - 176, fps, config: { damping: 18, stiffness: 90, mass: 1 } });
  const dip = interpolate(frame, [196, 224], [0, 1], { ...clamp, easing: EASE_IN });

  const box = {
    left: interpolate(grow, [0, 1], [SMALL.left, BIG.left]),
    top: interpolate(grow, [0, 1], [SMALL.top, BIG.top]),
    w: interpolate(grow, [0, 1], [SMALL.w, BIG.w]),
    h: interpolate(grow, [0, 1], [SMALL.h, BIG.h]),
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, opacity: fadeIn }}>
      {/* A - strip of large frames */}
      {stripOut > 0 ? (
        <div
          style={{
            position: "absolute",
            left: track,
            top: STRIP_TOP,
            opacity: stripOut,
            rotate: `${interpolate(frame, [0, 70], [-2, 0], clamp)}deg`,
          }}
        >
          <FilmStrip
            count={STRIP_KEYS.length}
            frameWidth={FW}
            frameHeight={FH}
            gap={GAP}
            startNumber={31}
            renderFrame={(i) =>
              i === CENTER && frame >= 66 ? null : (
                <CinematicPhotoFrame
                  photo={STRIP_KEYS[i]}
                  radius={0}
                  reveal={interpolate(frame, [i === CENTER ? 20 : 0, i === CENTER ? 56 : 40], [0.4, 1], clamp)}
                  style={{ position: "absolute", inset: 0 }}
                />
              )
            }
          />
        </div>
      ) : null}

      {/* B + C - the big print, polaroids, then pull back */}
      {frame >= 66 ? (
        <AbsoluteFill
          style={{
            scale: String(push * (1 - pull * 0.42)),
            translate: `${pull * -150}px ${pull * -280}px`,
            opacity: 1 - interpolate(frame, [148, 168], [0, 1], clamp),
            rotate: `${pull * -4}deg`,
          }}
        >
          <CinematicPhotoFrame
            photo="portrait"
            variant={grow > 0.5 ? "print" : "bare"}
            radius={0}
            style={{ position: "absolute", left: box.left, top: box.top, width: box.w, height: box.h, boxSizing: "border-box" }}
          />
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 1150,
              rotate: `${interpolate(pol1, [0, 1], [-24, -8])}deg`,
              translate: `${(1 - pol1) * -500}px ${(1 - pol1) * 200 - frame * 0.25}px`,
              opacity: interpolate(pol1, [0, 0.3], [0, 1], clamp),
            }}
          >
            <CinematicPhotoFrame photo="candid" variant="polaroid" radius={0} style={{ width: 360, height: 390 }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 630,
              top: 1210,
              rotate: `${interpolate(pol2, [0, 1], [26, 9])}deg`,
              translate: `${(1 - pol2) * 500}px ${(1 - pol2) * 200 - frame * 0.35}px`,
              opacity: interpolate(pol2, [0, 0.3], [0, 1], clamp),
            }}
          >
            <CinematicPhotoFrame photo="additional" variant="polaroid" radius={0} style={{ width: 340, height: 370 }}>
              <div
                style={{
                  position: "absolute",
                  left: 26,
                  bottom: 16,
                  fontFamily: FONTS.hand,
                  fontSize: 42,
                  color: COLORS.burgundy,
                  rotate: "-2deg",
                  clipPath: `inset(0 ${(1 - note) * 100}% 0 0)`,
                }}
              >
                a few favourites
              </div>
            </CinematicPhotoFrame>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* C - contact sheet */}
      {frame >= 140 ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: sheetIn,
            scale: String(interpolate(sheetIn, [0, 1], [1.25, 1]) * (1 + interpolate(frame, [176, 225], [0, 0.03], clamp))),
          }}
        >
          <div
            style={{
              position: "relative",
              width: 920,
              padding: "34px 40px 44px",
              backgroundColor: COLORS.cream,
              rotate: "-1.5deg",
              boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTS.sans, fontSize: 18, fontWeight: 700, letterSpacing: "0.3em", color: COLORS.brown, marginBottom: 22 }}>
              <span>CONTACT SHEET</span>
              <span>ROLL 01</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
              {SHEET_KEYS.map((k, i) => (
                <div key={i} style={{ position: "relative" }}>
                  <CinematicPhotoFrame photo={k} radius={0} style={{ width: "100%", height: 330, backgroundColor: COLORS.ink }} />
                  <div style={{ marginTop: 6, fontFamily: FONTS.sans, fontSize: 14, fontWeight: 600, letterSpacing: "0.2em", color: COLORS.beige }}>
                    {String(31 + i).padStart(2, "0")}A
                  </div>
                </div>
              ))}
            </div>
            {/* grease-pencil circle around the favourite */}
            <svg
              width="360"
              height="420"
              viewBox="0 0 360 420"
              style={{ position: "absolute", left: 40 + (920 - 80 - 44) / 3 + 22 - 50, top: 34 + 40 - 40, overflow: "visible" }}
            >
              <ellipse
                cx="180"
                cy="210"
                rx="160"
                ry="198"
                fill="none"
                stroke={COLORS.red}
                strokeWidth="7"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - circle * 1.05}
                transform="rotate(-6 180 210)"
              />
            </svg>
          </div>
          <div
            style={{
              position: "absolute",
              left: 560,
              top: 1160,
              rotate: `${interpolate(topPrint, [0, 1], [18, 6])}deg`,
              translate: `${(1 - topPrint) * 400}px ${(1 - topPrint) * 300}px`,
              opacity: interpolate(topPrint, [0, 0.3], [0, 1], clamp),
            }}
          >
            <CinematicPhotoFrame photo="hero" variant="print" radius={0} style={{ width: 400, height: 500 }} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* film burn tail from scene 4, and the exposure dip into scene 6 */}
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          opacity: burn,
          background: `radial-gradient(circle at 60% 55%, ${COLORS.cream} 0%, ${COLORS.red} 35%, transparent 70%)`,
        }}
      />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: dip * 0.9 }} />
    </AbsoluteFill>
  );
};
