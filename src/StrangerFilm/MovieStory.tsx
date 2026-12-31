import { Audio } from "@remotion/media";
import type React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { FilmTreatment } from "./components/FilmTreatment";
import { AUDIO, clamp, OVERLAP, SCENES, SFX_LENGTHS, type SfxName } from "./config";
import { Conversation } from "./scenes/Conversation";
import { OpeningCredits } from "./scenes/OpeningCredits";
import { OrdinaryDay } from "./scenes/OrdinaryDay";
import { Realisation } from "./scenes/Realisation";
import { RealityCheck } from "./scenes/RealityCheck";
import { ToBeContinued } from "./scenes/ToBeContinued";
import { UnexpectedDiscovery } from "./scenes/UnexpectedDiscovery";

// One sound effect at an absolute frame.
const Sfx: React.FC<{ readonly name: SfxName; readonly at: number; readonly volume: number }> = ({
  name,
  at,
  volume,
}) => {
  const { fps } = useVideoConfig();
  return (
    <Audio
      name={`sfx: ${name} @${at}`}
      src={staticFile(AUDIO.sfx(name))}
      from={at}
      durationInFrames={Math.ceil(SFX_LENGTHS[name] * fps) + 1}
      volume={volume * AUDIO.sfxVolume}
      premountFor={fps}
    />
  );
};

const PROJECTOR_LOOP_FROM = 102;
const PROJECTOR_STOP_AT = 1232;

// "A Stranger in My Notifications" - 42 s, 1080x1920, 30 fps. Timings live in config.ts.
export const MovieStory: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = SCENES;
  return (
    <AbsoluteFill>
      <FilmTreatment
        grain={0.15}
        leaks={[
          { from: 60, duration: 80, side: "top", strength: 0.35 },
          { from: 420, duration: 90, side: "right", strength: 0.4 },
          { from: 640, duration: 90, side: "left", strength: 0.3 },
          { from: 840, duration: 140, side: "right", strength: 0.45 },
          { from: 1170, duration: 90, side: "top", strength: 0.3 },
        ]}
      >
        <Sequence name="01 Opening credits" from={s.opening.from} durationInFrames={s.opening.duration + OVERLAP} premountFor={fps}>
          <OpeningCredits />
        </Sequence>
        <Sequence name="02 Ordinary day" from={s.ordinaryDay.from} durationInFrames={s.ordinaryDay.duration + OVERLAP} premountFor={fps}>
          <OrdinaryDay />
        </Sequence>
        <Sequence name="03 Unexpected discovery" from={s.discovery.from} durationInFrames={s.discovery.duration + OVERLAP} premountFor={fps}>
          <UnexpectedDiscovery />
        </Sequence>
        <Sequence name="04 Conversation" from={s.conversation.from} durationInFrames={s.conversation.duration + OVERLAP} premountFor={fps}>
          <Conversation />
        </Sequence>
        <Sequence name="05 Realisation" from={s.realisation.from} durationInFrames={s.realisation.duration + OVERLAP} premountFor={fps}>
          <Realisation />
        </Sequence>
        <Sequence name="06 Reality check" from={s.realityCheck.from} durationInFrames={s.realityCheck.duration + OVERLAP} premountFor={fps}>
          <RealityCheck />
        </Sequence>
        <Sequence name="07 To be continued" from={s.toBeContinued.from} durationInFrames={s.toBeContinued.duration} premountFor={fps}>
          <ToBeContinued />
        </Sequence>
      </FilmTreatment>

      {/* music: one continuous instrumental (arc is baked into scripts/stranger-audio.py) */}
      <Audio name="score" src={staticFile(AUDIO.score)} volume={AUDIO.musicVolume} />

      {/* projector bed: loud in the credits, a faint presence underneath, back up at the end */}
      <Sfx name="projector-start" at={12} volume={0.8} />
      <Audio
        name="projector loop"
        src={staticFile(AUDIO.sfx("projector-loop"))}
        from={PROJECTOR_LOOP_FROM}
        durationInFrames={PROJECTOR_STOP_AT - PROJECTOR_LOOP_FROM + 6}
        loop
        premountFor={fps}
        volume={(f) =>
          AUDIO.sfxVolume *
          interpolate(
            f + PROJECTOR_LOOP_FROM,
            [102, 140, 190, 1000, 1040, 1130, 1160, PROJECTOR_STOP_AT, PROJECTOR_STOP_AT + 6],
            [0.8, 0.7, 0.14, 0.14, 0.42, 0.42, 0.32, 0.32, 0],
            clamp,
          )
        }
      />
      <Sfx name="projector-stop" at={PROJECTOR_STOP_AT} volume={0.55} />

      <Sfx name="film-reel" at={24} volume={0.5} />
      <Sfx name="computer-on" at={152} volume={0.6} />
      <Sfx name="notification" at={290} volume={0.7} />
      <Sfx name="film-slide" at={336} volume={0.7} />
      <Sfx name="film-slide" at={372} volume={0.35} />
      <Sfx name="shutter" at={410} volume={0.8} />
      <Sfx name="impact-soft" at={480} volume={0.75} />
      <Sfx name="whoosh-soft" at={534} volume={0.4} />
      <Sfx name="notification" at={546} volume={0.32} />
      <Sfx name="notification" at={584} volume={0.26} />
      <Sfx name="typing-dots" at={594} volume={0.5} />
      <Sfx name="paper" at={622} volume={0.6} />
      <Sfx name="keyboard" at={640} volume={0.4} />
      <Sfx name="page-turn" at={752} volume={0.55} />
      <Sfx name="film-burn" at={774} volume={0.6} />
      <Sfx name="whoosh-soft" at={1014} volume={0.35} />
      <Sfx name="film-reel" at={1024} volume={0.4} />
      <Sfx name="whoosh-soft" at={1200} volume={0.2} />
    </AbsoluteFill>
  );
};
