import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CinematicPhotoFrame } from "../components/CinematicPhotoFrame";
import { FilmStrip } from "../components/FilmStrip";
import { InstagramNotification } from "../components/InstagramNotification";
import { KineticTypography } from "../components/KineticTypography";
import { MATCH_CIRCLES_TOP } from "../components/MatchReveal";
import { clamp, COLORS, EASE_IN, EASE_IN_OUT, FONTS } from "../config";

// Film strip geometry: 8 frames, the hero frame (index 1) is where the match photo lands.
const FRAME_W = 520;
const FRAME_H = 680;
const GAP = 30;
const MARGIN = 54; // FilmStrip's film base above/below the frames
const LANDING = 1;
const frameCenter = (i: number) => GAP + i * (FRAME_W + GAP) + FRAME_W / 2;
const STRIP_TOP = 960 - (FRAME_H + MARGIN * 2) / 2;

// Her photo circle in the match layout (see MatchReveal): 190 px with border, centred at x 463.
const CIRCLE = { x: 463, y: MATCH_CIRCLES_TOP + 95, size: 190 };

// Which frames carry a photograph; the rest stay empty, like an unexposed contact strip.
const FRAME_PHOTOS: Record<number, "hero" | "night" | "additional"> = { 1: "hero", 3: "night", 5: "additional" };

// Faint contact-sheet ruling behind the strip.
const ContactSheet: React.FC<{ readonly opacity: number }> = ({ opacity }) => (
  <AbsoluteFill
    style={{
      opacity,
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gridTemplateRows: "repeat(5, 1fr)",
      gap: 36,
      padding: "120px 70px",
    }}
  >
    {Array.from({ length: 15 }).map((_, i) => (
      <div key={i} style={{ border: `1px solid ${COLORS.cream}`, borderRadius: 3 }} />
    ))}
  </AbsoluteFill>
);

// SCENE 03 - From the match to Instagram (330-539). The match folds into a single
// exposure on a 35mm strip; the strip runs past like a contact sheet, leaves the
// screen black, and a notification arrives.
export const TheInstagram: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 8], [0, 1], clamp);
  // burgundy match world -> solid ink
  const toInk = interpolate(frame, [12, 40], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  // match type lifts away through its mask
  const typeOut = interpolate(frame, [4, 26], [0, 1], { ...clamp, easing: EASE_IN });
  const discOut = interpolate(frame, [4, 22], [0, 1], { ...clamp, easing: EASE_IN });

  // the photo circle opens into the landing frame of the strip
  const morph = interpolate(frame, [8, 42], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const mW = interpolate(morph, [0, 1], [CIRCLE.size, FRAME_W]);
  const mH = interpolate(morph, [0, 1], [CIRCLE.size, FRAME_H]);
  const mX = interpolate(morph, [0, 1], [CIRCLE.x, 540]);
  const mY = interpolate(morph, [0, 1], [CIRCLE.y, 960]);
  const mR = interpolate(morph, [0, 1], [CIRCLE.size / 2, 7]);

  // the strip materialises around it, then tracks; at 100 it drops away
  const stripIn = interpolate(frame, [32, 46], [0, 1], clamp);
  const track = interpolate(frame, [44, 104], [540 - frameCenter(LANDING), 540 - frameCenter(4)], {
    ...clamp,
    easing: EASE_IN_OUT,
  });
  const drop = interpolate(frame, [100, 124], [0, 1], { ...clamp, easing: EASE_IN });
  const sheet = interpolate(frame, [40, 60, 100, 120], [0, 0.06, 0.06, 0], clamp);

  // notification, then the words
  const notify = spring({ frame: frame - 125, fps, config: { damping: 18, stiffness: 120, mass: 0.8 } });
  const dock = interpolate(frame, [150, 178], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const out = interpolate(frame, [196, 222], [0, 1], { ...clamp, easing: EASE_IN });

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <AbsoluteFill style={{ backgroundColor: COLORS.burgundy }} />
      <AbsoluteFill style={{ backgroundColor: COLORS.ink, opacity: toInk }} />
      <ContactSheet opacity={sheet} />

      {/* the match, folding away */}
      {typeOut < 1 ? (
        <div
          style={{
            position: "absolute",
            top: 600,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: FONTS.serif,
            fontSize: 190,
            fontWeight: 600,
            fontStyle: "italic",
            letterSpacing: `${0.01 + typeOut * 0.12}em`,
            lineHeight: 0.95,
            color: COLORS.cream,
            whiteSpace: "pre",
            opacity: 1 - typeOut,
            translate: `0 ${-typeOut * 60}px`,
            filter: typeOut > 0 ? `blur(${typeOut * 8}px)` : undefined,
          }}
        >
          {"IT'S A\nMATCH."}
        </div>
      ) : null}
      {discOut < 1 ? (
        <div
          style={{
            position: "absolute",
            top: MATCH_CIRCLES_TOP,
            left: 522,
            width: 190,
            height: 190,
            boxSizing: "border-box",
            borderRadius: 95,
            border: `5px solid ${COLORS.cream}`,
            backgroundColor: COLORS.burgundy,
            opacity: 1 - discOut,
            translate: `${discOut * 220}px 0`,
          }}
        />
      ) : null}

      {/* the 35mm strip */}
      {stripIn > 0 && drop < 1 ? (
        <div
          style={{
            position: "absolute",
            left: track,
            top: STRIP_TOP,
            opacity: stripIn * (1 - drop),
            rotate: `${interpolate(frame, [44, 104], [0, -2.5], clamp) + drop * -4}deg`,
            translate: `0 ${drop * 420}px`,
            transformOrigin: `${frameCenter(LANDING)}px 50%`,
          }}
        >
          <FilmStrip
            count={8}
            frameWidth={FRAME_W}
            frameHeight={FRAME_H}
            gap={GAP}
            startNumber={14}
            renderFrame={(i) =>
              FRAME_PHOTOS[i] ? (
                <CinematicPhotoFrame
                  photo={FRAME_PHOTOS[i]}
                  reveal={i === LANDING ? 1 : interpolate(frame, [60, 84], [0.3, 1], clamp)}
                  radius={0}
                  style={{ position: "absolute", inset: 0 }}
                />
              ) : null
            }
          />
        </div>
      ) : null}

      {/* her photo, opening from the match circle into the landing frame */}
      {frame < 47 ? (
        <div
          style={{
            position: "absolute",
            left: mX,
            top: mY,
            width: mW,
            height: mH,
            translate: "-50% -50%",
            borderRadius: mR,
            boxSizing: "border-box",
            border: `${interpolate(morph, [0, 1], [5, 0])}px solid ${COLORS.cream}`,
            overflow: "hidden",
            opacity: interpolate(frame, [40, 46], [1, 0], clamp),
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
          }}
        >
          <CinematicPhotoFrame photo="hero" radius={0} style={{ position: "absolute", inset: 0 }} />
        </div>
      ) : null}

      {/* Instagram arrives on solid black */}
      <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 6}px)` : undefined }}>
        {frame >= 125 ? (
          <div
            style={{
              position: "absolute",
              left: 90,
              top: interpolate(dock, [0, 1], [760, 1000]),
              scale: String(1 - dock * 0.12),
            }}
          >
            <InstagramNotification enter={notify} />
          </div>
        ) : null}
        <KineticTypography
          text="AND THEN..."
          at={150}
          mode="chars"
          stagger={1.6}
          exitAt={176}
          exitDuration={8}
          font="sans"
          size={38}
          weight={600}
          tracking={0.42}
          trackingFrom={0.7}
          color={COLORS.beige}
          style={{ position: "absolute", top: 520, left: 0, right: 0 }}
        />
        <KineticTypography
          text={"WE STARTED\nTALKING."}
          at={180}
          mode="mask"
          duration={18}
          size={150}
          tracking={0.01}
          lineHeight={0.95}
          accent={{ lines: [1], color: COLORS.red, italic: true }}
          style={{ position: "absolute", top: 420, left: 0, right: 0 }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
