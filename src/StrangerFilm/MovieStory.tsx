import { Audio } from "@remotion/media";
import type React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { FilmTreatment } from "./components/FilmTreatment";
import { AUDIO, clamp, OVERLAP, SCENES, SFX_LENGTHS, type SfxName } from "./config";
import { TheConclusion } from "./scenes/TheConclusion";
import { TheConversations } from "./scenes/TheConversations";
import { TheEnding } from "./scenes/TheEnding";
import { TheHinge } from "./scenes/TheHinge";
import { TheInstagram } from "./scenes/TheInstagram";
import { TheMatch } from "./scenes/TheMatch";
import { ThePhotographs } from "./scenes/ThePhotographs";

// One sound effect at an absolute frame.
const Sfx: React.FC<{ readonly name: SfxName; readonly at: number; readonly volume: number }> = ({ name, at, volume }) => {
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

const LOOP_FROM = 96;
const STOP_AT = 1318;

// "From a Match to a Notification" (V3, modern vintage cinema) - 45 s, 1080x1920, 30 fps.
export const MovieStory: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = SCENES;
  return (
    <AbsoluteFill>
      <FilmTreatment
        leaks={[
          { from: 40, duration: 80, side: "top", strength: 0.25 },
          { from: 420, duration: 90, side: "right", strength: 0.25 },
          { from: 800, duration: 110, side: "right", strength: 0.35 },
          { from: 900, duration: 100, side: "left", strength: 0.3 },
          { from: 1240, duration: 90, side: "top", strength: 0.25 },
        ]}
      >
        <Sequence name="01 Hinge" from={s.hinge.from} durationInFrames={s.hinge.duration + OVERLAP} premountFor={fps}>
          <TheHinge />
        </Sequence>
        <Sequence name="02 The match" from={s.match.from} durationInFrames={s.match.duration + OVERLAP} premountFor={fps}>
          <TheMatch />
        </Sequence>
        <Sequence name="03 Instagram" from={s.instagram.from} durationInFrames={s.instagram.duration + OVERLAP} premountFor={fps}>
          <TheInstagram />
        </Sequence>
        <Sequence name="04 Conversations" from={s.conversations.from} durationInFrames={s.conversations.duration + OVERLAP} premountFor={fps}>
          <TheConversations />
        </Sequence>
        <Sequence name="05 Her photographs" from={s.photographs.from} durationInFrames={s.photographs.duration + OVERLAP} premountFor={fps}>
          <ThePhotographs />
        </Sequence>
        <Sequence name="06 Conclusion" from={s.conclusion.from} durationInFrames={s.conclusion.duration + OVERLAP} premountFor={fps}>
          <TheConclusion />
        </Sequence>
        <Sequence name="07 Ending" from={s.ending.from} durationInFrames={s.ending.duration} premountFor={fps}>
          <TheEnding />
        </Sequence>
      </FilmTreatment>

      {/* one continuous instrumental; its arc is composed in scripts/stranger-audio.py */}
      <Audio name="score" src={staticFile(AUDIO.score)} volume={AUDIO.musicVolume} />

      {/* projector bed: present in the opening, faint underneath, back up for the ending */}
      <Sfx name="projector-start" at={6} volume={0.7} />
      <Audio
        name="projector loop"
        src={staticFile(AUDIO.sfx("projector-loop"))}
        from={LOOP_FROM}
        durationInFrames={STOP_AT - LOOP_FROM + 6}
        loop
        premountFor={fps}
        volume={(f) =>
          AUDIO.sfxVolume *
          interpolate(
            f + LOOP_FROM,
            [96, 130, 190, 330, 350, 430, 470, 980, 1020, 1300, STOP_AT, STOP_AT + 6],
            [0.6, 0.5, 0.1, 0.1, 0.26, 0.26, 0.1, 0.1, 0.3, 0.3, 0.3, 0],
            clamp,
          )
        }
      />
      <Sfx name="projector-stop" at={STOP_AT} volume={0.5} />

      {/* 01 hinge */}
      <Sfx name="click" at={44} volume={0.5} />
      <Sfx name="scroll" at={80} volume={0.5} />
      <Sfx name="scroll" at={120} volume={0.55} />
      {/* 02 match */}
      <Sfx name="card-swoosh" at={150} volume={0.7} />
      <Sfx name="click" at={265} volume={0.5} />
      <Sfx name="impact-soft" at={288} volume={0.55} />
      <Sfx name="match-chime" at={290} volume={0.6} />
      {/* 03 instagram */}
      <Sfx name="film-slide" at={336} volume={0.7} />
      <Sfx name="film-reel" at={345} volume={0.45} />
      <Sfx name="film-slide" at={400} volume={0.4} />
      <Sfx name="notification" at={456} volume={0.75} />
      <Sfx name="shutter" at={510} volume={0.5} />
      {/* 04 conversations */}
      <Sfx name="message-pop" at={544} volume={0.5} />
      <Sfx name="message-pop" at={582} volume={0.45} />
      <Sfx name="typing-dots" at={594} volume={0.5} />
      <Sfx name="keyboard" at={598} volume={0.3} />
      <Sfx name="paper" at={606} volume={0.5} />
      <Sfx name="message-pop" at={624} volume={0.4} />
      <Sfx name="paper" at={632} volume={0.4} />
      <Sfx name="message-pop" at={640} volume={0.4} />
      <Sfx name="message-pop" at={654} volume={0.35} />
      <Sfx name="page-turn" at={700} volume={0.4} />
      <Sfx name="film-burn" at={768} volume={0.6} />
      {/* 05 photographs */}
      <Sfx name="film-reel" at={785} volume={0.4} />
      <Sfx name="shutter" at={860} volume={0.6} />
      <Sfx name="paper" at={872} volume={0.45} />
      <Sfx name="shutter" at={930} volume={0.4} />
      {/* 06 conclusion */}
      <Sfx name="whoosh-soft" at={986} volume={0.35} />
      <Sfx name="impact-soft" at={1178} volume={0.3} />
      {/* 07 ending */}
      <Sfx name="whoosh-soft" at={1198} volume={0.25} />
    </AbsoluteFill>
  );
};
