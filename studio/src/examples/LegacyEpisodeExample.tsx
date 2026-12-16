import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { StageFrame } from "../components/StageFrame";
import { SubtitleBar } from "../components/SubtitleBar";
import { ChatDemoScene } from "../scenes/ChatDemoScene";
import { ConclusionBoardScene } from "../scenes/ConclusionBoardScene";
import { ComparisonMatrixScene } from "../scenes/ComparisonMatrixScene";
import { DiagramFlowScene } from "../scenes/DiagramFlowScene";
import { ExportStemsScene } from "../scenes/ExportStemsScene";
import { HookArenaScene } from "../scenes/HookArenaScene";
import { OutroSummaryScene } from "../scenes/OutroSummaryScene";
import { getTheme } from "../themes";
import type { AspectMode, EpisodeBeat, EpisodeSpec, ThemeId } from "../types";

export type EpisodeVideoProps = {
  episode: EpisodeSpec;
  aspect: AspectMode;
  overrideThemeId?: ThemeId;
};

export function computeBeatFrames(beat: EpisodeBeat, fps: number): number {
  const pad = beat.padSec ?? 0.45;
  return Math.max(Math.round(fps * 2), Math.round((beat.durationSec + pad) * fps));
}

export function computeTotalFrames(episode: EpisodeSpec): number {
  return episode.beats.reduce((sum, b) => sum + computeBeatFrames(b, episode.fps), 0);
}

const FontLoaderStyle: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'GeoHandBrush';
      src: url('${staticFile("fonts/MaShanZheng-Regular.ttf")}') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      unicode-range: U+4E00-9FFF, U+3000-303F, U+FF00-FFEF;
    }
    @font-face {
      font-family: 'GeoHandCute';
      src: url('${staticFile("fonts/ZCOOLKuaiLe-Regular.ttf")}') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      unicode-range: U+4E00-9FFF, U+3000-303F, U+FF00-FFEF;
    }
  `}</style>
);

const BeatRenderer: React.FC<{
  beat: EpisodeBeat;
  beatIndex: number;
  totalBeats: number;
  themeId: ThemeId;
  aspect: AspectMode;
}> = ({ beat, beatIndex, totalBeats, themeId, aspect }) => {
  const { fps } = useVideoConfig();
  const theme = getTheme(themeId);
  const speakingFrames = Math.max(1, Math.round(beat.durationSec * fps));

  const isHook = beat.visual.kind === "hook-arena";
  const mood =
    beat.visual.kind === "hook-arena"
      ? "surprised"
      : beat.visual.kind === "chat-demo" || beat.visual.kind === "outro-summary"
        ? "happy"
        : beat.visual.kind === "diagram-flow"
          ? "thinking"
          : "neutral";

  const renderVisual = () => {
    switch (beat.visual.kind) {
      case "hook-arena":
        return <HookArenaScene visual={beat.visual} theme={theme} aspect={aspect} />;
      case "conclusion-board":
        return <ConclusionBoardScene visual={beat.visual} theme={theme} aspect={aspect} />;
      case "diagram-flow":
        return <DiagramFlowScene visual={beat.visual} theme={theme} aspect={aspect} />;
      case "chat-demo":
        return <ChatDemoScene visual={beat.visual} theme={theme} aspect={aspect} />;
      case "comparison-matrix":
        return <ComparisonMatrixScene visual={beat.visual} theme={theme} aspect={aspect} />;
      case "export-stems":
        return <ExportStemsScene visual={beat.visual} theme={theme} aspect={aspect} />;
      case "outro-summary":
        return <OutroSummaryScene visual={beat.visual} theme={theme} aspect={aspect} />;
    }
  };

  return (
    <AbsoluteFill>
      <StageFrame
        theme={theme}
        aspect={aspect}
        chapterTitle={beat.chapterTitle}
        beatIndex={beatIndex}
        totalBeats={totalBeats}
        camera={isHook ? "none" : beat.camera ?? "slow-push"}
        mood={mood}
        hideChrome={isHook}
      >
        {renderVisual()}
      </StageFrame>

      {/* Synced Seed-TTS 3.0 Voiceover Audio */}
      {beat.audioFile && <Audio src={staticFile(beat.audioFile)} volume={1.0} />}

      {/* Procedural Foley / UI Micro-SFX cues */}
      {(beat.sfx ?? []).map((cue, idx) => (
        <Sequence key={idx} from={Math.max(0, Math.round(cue.offsetSec * fps))}>
          <Audio src={staticFile(`sfx/${cue.cue}.wav`)} volume={(cue.volume ?? 1) * theme.sfxVolume} />
        </Sequence>
      ))}

      {/* Optional Real MELO Music Demo Snippet (fade in/out smoothly) */}
      {beat.musicDemo && (
        <Sequence
          from={Math.round(beat.musicDemo.enterAtSec * fps)}
          durationInFrames={Math.round(beat.musicDemo.durationSec * fps)}
        >
          <Audio
            src={staticFile(beat.musicDemo.file)}
            startFrom={Math.round(beat.musicDemo.startFromSec * fps)}
            volume={(f) => {
              const dur = Math.round(beat.musicDemo!.durationSec * fps);
              const fadeIn = interpolate(f, [0, Math.round(fps * 0.4)], [0, 1], { extrapolateRight: "clamp" });
              const fadeOut = interpolate(f, [Math.max(0, dur - Math.round(fps * 0.6)), dur], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return beat.musicDemo!.volume * fadeIn * fadeOut;
            }}
          />
        </Sequence>
      )}

      {/* Synced Clean Short Subtitles */}
      <SubtitleBar text={beat.narration} speakingFrames={speakingFrames} theme={theme} aspect={aspect} />
    </AbsoluteFill>
  );
};

export const EpisodeVideo: React.FC<EpisodeVideoProps> = ({ episode, aspect, overrideThemeId }) => {
  const { fps } = useVideoConfig();
  const activeThemeId = overrideThemeId ?? episode.themeId;
  const theme = getTheme(activeThemeId);
  const totalFrames = computeTotalFrames(episode);

  let cursor = 0;
  const placements = episode.beats.map((beat, idx) => {
    const durationInFrames = computeBeatFrames(beat, fps);
    const from = cursor;
    cursor += durationInFrames;
    return { beat, idx, from, durationInFrames };
  });

  // Find frame range where a real MELO music demo plays so background music ducks cleanly
  const demoRanges = placements
    .filter((p) => Boolean(p.beat.musicDemo))
    .map((p) => {
      const start = p.from + Math.round(p.beat.musicDemo!.enterAtSec * fps);
      const end = start + Math.round(p.beat.musicDemo!.durationSec * fps);
      return [start, end] as const;
    });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.palette.bg }}>
      <FontLoaderStyle />

      {/* Subtle ambient MELO instrumental bed (kept very gentle like 数字黑魔法, ducks during demo) */}
      {episode.bgmFile && (
        <Audio
          src={staticFile(episode.bgmFile)}
          loop
          volume={(f) => {
            const inDemo = demoRanges.some(([s, e]) => f >= s - 10 && f <= e + 10);
            const fadeOut = interpolate(f, [Math.max(0, totalFrames - fps * 1.5), totalFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (inDemo ? 0.015 : theme.bgmVolume) * fadeOut;
          }}
        />
      )}

      {placements.map(({ beat, idx, from, durationInFrames }) => (
        <Sequence key={beat.id} from={from} durationInFrames={durationInFrames}>
          <BeatRenderer
            beat={beat}
            beatIndex={idx}
            totalBeats={episode.beats.length}
            themeId={activeThemeId}
            aspect={aspect}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
