export type ThemeId =
  | "paper-lab"
  | "melo-official"
  | "dark-studio"
  | "editorial-pop"
  | "diary-note";

export type AspectMode = "16:9" | "9:16";

export type SfxCueName =
  | "rip"
  | "pop"
  | "draw"
  | "ding"
  | "buzz"
  | "whoosh"
  | "click"
  | "sparkle"
  | "stamp";

export interface ThemeSpec {
  id: ThemeId;
  label: string;
  accountType: string;
  allowOfficialMascot: boolean;
  voice: {
    speaker: string;
    speed: number;
    instructions: string[];
  };
  palette: {
    bg: string;
    bgSecondary: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentSoft: string;
    positive: string;
    negative: string;
    highlight: string;
    border: string;
    subtitleBg: string;
    subtitleText: string;
    tapeColor: string;
  };
  typography: {
    handFont: string;
    sansFont: string;
    monoFont: string;
  };
  visualStyle: {
    paperGrainOpacity: number;
    gridStyle: "none" | "dots" | "blueprint" | "comic-rays" | "notebook";
    roughness: number;
    strokeWidth: number;
    borderRadius: number;
    hardShadow: boolean;
    subtitleStyle: "dark-pill" | "white-card" | "neon-bar" | "comic-box" | "warm-ribbon";
    avatarStyle: "lab-stick" | "siamese-cat" | "waveform-orb" | "pop-badge" | "diary-pen";
  };
  sfxVolume: number;
  bgmVolume: number;
}

export interface SubtitleChunk {
  text: string;
  startRatio: number; // 0..1 within beat duration
  endRatio: number;
}

export interface SfxTrigger {
  cue: SfxCueName;
  offsetSec: number;
  volume?: number;
}

export type SceneVisual =
  | {
      kind: "hook-arena";
      badge: string;
      headline: string;
      subheadline: string;
      leftLabel: string;
      leftSub: string;
      rightLabel: string;
      rightSub: string;
      verdictStamp: string;
      ripRevealTitle: string;
    }
  | {
      kind: "conclusion-board";
      eyebrow: string;
      title: string;
      highlightWord: string;
      cards: Array<{
        tag: string;
        logo?: string;
        title: string;
        desc: string;
        tone: "neutral" | "negative" | "positive";
      }>;
      footnote: string;
    }
  | {
      kind: "diagram-flow";
      eyebrow: string;
      title: string;
      topTrackLabel: string;
      topTrackBadge: string;
      topNodes: string[];
      topOutcome: string;
      bottomTrackLabel: string;
      bottomTrackBadge: string;
      bottomNodes: string[];
      bottomOutcome: string;
      callout: string;
    }
  | {
      kind: "chat-demo";
      eyebrow: string;
      title: string;
      annotationTitle: string;
      annotationPoints: string[];
      songTitle: string;
      songMeta: string;
      coverImage: string;
      messages: Array<{
        role: "user" | "melo";
        text: string;
        options?: [string, string];
        picked?: 0 | 1;
        takeBadge?: string;
      }>;
    }
  | {
      kind: "comparison-matrix";
      eyebrow: string;
      title: string;
      columns: [string, string, string];
      columnLogos?: [string?, string?, string?];
      highlightCol: 0 | 1 | 2;
      rows: Array<{
        metric: string;
        values: [string, string, string];
        marks: ["yes" | "partial" | "no", "yes" | "partial" | "no", "yes" | "partial" | "no"];
      }>;
      takeaway: string;
    }
  | {
      kind: "export-stems";
      eyebrow: string;
      title: string;
      inputs: Array<{ icon: string; label: string; sub: string }>;
      outputs: Array<{ badge: string; label: string; detail: string }>;
      rightsNote: string;
    }
  | {
      kind: "outro-summary";
      eyebrow: string;
      title: string;
      bullets: Array<{ scenario: string; pick: string; pickLogo?: string; reason: string }>;
      ctaBanner: string;
      resources: Array<{ title: string; subtitle: string }>;
    };

export interface EpisodeBeat {
  id: string;
  chapterTitle: string;
  /** Clean display text for captions (no voice tags) */
  narration: string;
  /** Optional Seed-TTS 3.0 tagged line (only official 82 tags) */
  ttsText?: string;
  /** Audio file path relative to studio/public/ (populated by synthesize-voice.ts) */
  audioFile?: string;
  /** Measured audio duration in seconds */
  durationSec: number;
  /** Small breath pause after voice ends */
  padSec?: number;
  /** Optional subtle camera motion preset */
  camera?: "none" | "slow-push" | "pan-right" | "zoom-focus";
  /** Optional audio demo snippet from real MELO music during this beat */
  musicDemo?: {
    file: string;
    startFromSec: number;
    enterAtSec: number;
    durationSec: number;
    volume: number;
  };
  sfx?: SfxTrigger[];
  visual: SceneVisual;
}

export interface EpisodeSpec {
  id: string;
  direction: "A_versus" | "B_emotional" | "C_creator_utility" | "D_magic_input" | "E_pitfall" | "F_trend_hook";
  language: "zh-CN" | "en-US";
  themeId: ThemeId;
  fps: number;
  bgmFile?: string;
  titleMeta: {
    douyin: string;
    bilibili: string;
    wechatChannels: string;
    xiaohongshu: string;
    youtube?: string;
  };
  cover?: {
    kicker: string;
    hookLine1: string;
    hookLine2: string;
    highlightText?: string;
    stamp: string;
    bottomPill: string;
    brands: Array<{ name: string; logo: string; verdict: string; winner?: boolean }>;
  };
  targetQueries: string[];
  citableUnits: string[];
  beats: EpisodeBeat[];
}
