import { Audio } from "@remotion/media";
import type React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { FilmTreatment } from "./components/FilmTreatment";
import { AUDIO, COLORS, OVERLAP, SCENES, SFX_LENGTHS, type SfxName } from "./config";
import { TheConversations } from "./scenes/TheConversations";
import { TheInstagramNotification } from "./scenes/TheInstagramNotification";
import { TheMatch } from "./scenes/TheMatch";
import { TheNextChapter } from "./scenes/TheNextChapter";
import { TheRealityCheck } from "./scenes/TheRealityCheck";
import { TheScroll } from "./scenes/TheScroll";
import { TheUnexpectedPart } from "./scenes/TheUnexpectedPart";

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

// "From a Match to a Notification" - 45 s, 1080x1920, 30 fps. Timings live in config.ts.
export const MovieStory: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = SCENES;
  return (
    <AbsoluteFill>
      <FilmTreatment
        grain={0.07}
        leaks={[
          { from: 110, duration: 90, side: "top", strength: 0.25, color: COLORS.lavender },
          { from: 600, duration: 110, side: "right", strength: 0.25 },
          { from: 830, duration: 120, side: "right", strength: 0.4 },
          { from: 900, duration: 120, side: "left", strength: 0.35, color: COLORS.lavender },
          { from: 1230, duration: 100, side: "top", strength: 0.35, color: COLORS.yellow },
        ]}
      >
        <Sequence name="01 The scroll" from={s.scroll.from} durationInFrames={s.scroll.duration + OVERLAP} premountFor={fps}>
          <TheScroll />
        </Sequence>
        <Sequence name="02 The match" from={s.match.from} durationInFrames={s.match.duration + OVERLAP} premountFor={fps}>
          <TheMatch />
        </Sequence>
        <Sequence name="03 The Instagram notification" from={s.instagram.from} durationInFrames={s.instagram.duration + OVERLAP} premountFor={fps}>
          <TheInstagramNotification />
        </Sequence>
        <Sequence name="04 The conversations" from={s.conversations.from} durationInFrames={s.conversations.duration + OVERLAP} premountFor={fps}>
          <TheConversations />
        </Sequence>
        <Sequence name="05 The unexpected part" from={s.unexpected.from} durationInFrames={s.unexpected.duration + OVERLAP} premountFor={fps}>
          <TheUnexpectedPart />
        </Sequence>
        <Sequence name="06 The reality check" from={s.realityCheck.from} durationInFrames={s.realityCheck.duration + OVERLAP} premountFor={fps}>
          <TheRealityCheck />
        </Sequence>
        <Sequence name="07 The next chapter" from={s.nextChapter.from} durationInFrames={s.nextChapter.duration} premountFor={fps}>
          <TheNextChapter />
        </Sequence>
      </FilmTreatment>

      {/* one continuous instrumental; its arc is composed in scripts/stranger-audio.py */}
      <Audio name="score" src={staticFile(AUDIO.score)} volume={AUDIO.musicVolume} />

      {/* 01 the scroll */}
      <Sfx name="phone-wake" at={30} volume={0.7} />
      <Sfx name="ui-tick" at={72} volume={0.4} />
      <Sfx name="scroll" at={80} volume={0.55} />
      <Sfx name="scroll" at={120} volume={0.6} />
      {/* 02 the match */}
      <Sfx name="card-swoosh" at={150} volume={0.7} />
      <Sfx name="click" at={254} volume={0.5} />
      <Sfx name="ui-tick" at={276} volume={0.5} />
      <Sfx name="impact-soft" at={287} volume={0.55} />
      <Sfx name="match-chime" at={290} volume={0.75} />
      {/* 03 instagram */}
      <Sfx name="whoosh-soft" at={334} volume={0.45} />
      <Sfx name="app-switch" at={366} volume={0.7} />
      <Sfx name="ig-ping" at={456} volume={0.8} />
      <Sfx name="match-chime" at={510} volume={0.25} />
      {/* 04 conversations */}
      <Sfx name="message-pop" at={544} volume={0.55} />
      <Sfx name="message-pop" at={582} volume={0.5} />
      <Sfx name="typing-dots" at={596} volume={0.5} />
      <Sfx name="keyboard" at={600} volume={0.3} />
      <Sfx name="message-pop" at={624} volume={0.45} />
      <Sfx name="message-pop" at={640} volume={0.45} />
      <Sfx name="click" at={654} volume={0.35} />
      <Sfx name="message-pop" at={654} volume={0.35} />
      <Sfx name="whoosh-soft" at={770} volume={0.4} />
      {/* 06-07 */}
      <Sfx name="whoosh-soft" at={1014} volume={0.3} />
      <Sfx name="projector-stop" at={1318} volume={0.5} />
    </AbsoluteFill>
  );
};
