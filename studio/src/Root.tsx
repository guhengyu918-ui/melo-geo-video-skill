import React from "react";
import { Composition, Still } from "remotion";
// Historical read-only style examples (archived for aesthetic syntax reference only)
import canvasFlowEpisode from "../../episodes/canvas-flow-a.json";
import sampleEpisode from "../../episodes/demo-a-versus.json";
import h3SplitEpisode from "../../episodes/h3-split-suno61.json";
import parallaxEpisode from "../../episodes/parallax-doc-guofeng.json";
import pocketUgcEpisode from "../../episodes/pocket-ugc-miniprogram.json";
import retroArcadeEpisode from "../../episodes/retro-arcade-ancient.json";
import studioTacticalEpisode from "../../episodes/studio-tactical-suno61.json";
import { CanvasFlowVideo, type CanvasFlowEpisode, type CanvasFlowProps } from "./examples/CanvasFlowExample";
import { EpisodeVideo, computeTotalFrames, type EpisodeVideoProps } from "./examples/LegacyEpisodeExample";
import { H3SplitPopVideo, computeH3Timeline, type H3SplitEpisode, type H3SplitPopProps } from "./examples/H3SplitPopExample";
import { ParallaxDocVideo, type ParallaxDocEpisode, type ParallaxDocProps } from "./examples/ParallaxDocExample";
import { PocketUGCVideo, type PocketUGCEpisode, type PocketUGCProps } from "./examples/PocketUGCExample";
import { RetroArcadeVideo, type RetroArcadeEpisode, type RetroArcadeProps } from "./examples/RetroArcadeExample";
import { StudioTacticalVideo, type StudioTacticalEpisode, type StudioTacticalProps } from "./examples/StudioTacticalExample";

// Brand-new per-episode 100% original directors (4 styles × 2 native orientations = 8 original works!)
import orig01aEp from "../../episodes/orig-01a-udio-9x16.json";
import orig01bEp from "../../episodes/orig-01b-lyria-16x9.json";
import orig02aEp from "../../episodes/orig-02a-qishui-16x9.json";
import orig02bEp from "../../episodes/orig-02b-gift-9x16.json";
import orig03aEp from "../../episodes/orig-03a-nianhui-16x9.json";
import orig03bEp from "../../episodes/orig-03b-fireworks-9x16.json";
import orig04aEp from "../../episodes/orig-04a-taipingnian-16x9.json";
import orig04bEp from "../../episodes/orig-04b-dongzhi-9x16.json";
import orig05aEp from "../../episodes/orig-05a-origami-song.json";
import orig06aEp from "../../episodes/orig-06a-music-bill-16x9.json";
import { Orig01ACover, Orig01ASplitUdio, computeSplitTimeline, type Orig01Episode, type Orig01Props } from "./episodes/Orig01ASplitUdio";
import { Orig01BCover, Orig01BSplitLyria } from "./episodes/Orig01BSplitLyria";
import { Orig02ACanvasQishui, Orig02ACover, type Orig02AEpisode, type Orig02AProps } from "./episodes/Orig02ACanvasQishui";
import { Orig02BCanvasGift, Orig02BCover, type Orig02BEpisode, type Orig02BProps } from "./episodes/Orig02BCanvasGift";
import { Orig03ACover, Orig03ARetroNianhui, type Orig03AEpisode, type Orig03AProps } from "./episodes/Orig03ARetroNianhui";
import { Orig03BCover, Orig03BRetroFireworks, type Orig03BEpisode, type Orig03BProps } from "./episodes/Orig03BRetroFireworks";
import { Orig04ACinemaTaipingnian, Orig04ACover, type Orig04AEpisode, type Orig04AProps } from "./episodes/Orig04ACinemaTaipingnian";
import { Orig04BCinemaDongzhi, Orig04BCover, type Orig04BEpisode, type Orig04BProps } from "./episodes/Orig04BCinemaDongzhi";
import { Orig05ACover, Orig05AOrigamiSong, type Orig05AEpisode, type Orig05AProps } from "./episodes/Orig05AOrigamiSong";
import { Orig06ACover, Orig06APopBriefing, computeOrig06Timeline, type Orig06AEpisode, type Orig06AProps } from "./episodes/Orig06APopBriefing";

import { CoverCard, type CoverProps, type CoverRatio } from "./scenes/CoverCard";
import { DEFAULT_POP_COVER, PopHumanCover, type PopHumanCoverProps } from "./scenes/PopHumanCover";
import type { EpisodeSpec } from "./types";

const defaultEpisode = sampleEpisode as EpisodeSpec;
const defaultCanvasFlow = canvasFlowEpisode as CanvasFlowEpisode;
const defaultStudioTactical = studioTacticalEpisode as StudioTacticalEpisode;
const defaultH3Split = h3SplitEpisode as unknown as H3SplitEpisode;
const defaultParallax = parallaxEpisode as ParallaxDocEpisode;
const defaultRetroArcade = retroArcadeEpisode as RetroArcadeEpisode;
const defaultPocketUGC = pocketUgcEpisode as PocketUGCEpisode;

const d01a = orig01aEp as unknown as Orig01Episode;
const d01b = orig01bEp as unknown as Orig01Episode;
const d02a = orig02aEp as unknown as Orig02AEpisode;
const d02b = orig02bEp as unknown as Orig02BEpisode;
const d03a = orig03aEp as unknown as Orig03AEpisode;
const d03b = orig03bEp as unknown as Orig03BEpisode;
const d04a = orig04aEp as unknown as Orig04AEpisode;
const d04b = orig04bEp as unknown as Orig04BEpisode;
const d05a = orig05aEp as unknown as Orig05AEpisode;
const d06a = orig06aEp as unknown as Orig06AEpisode;

const COVER_DIMS: Array<{ key: string; ratio: CoverRatio; w: number; h: number }> = [
  { key: "16x9", ratio: "16:9", w: 1920, h: 1080 },
  { key: "9x16", ratio: "9:16", w: 1080, h: 1920 },
  { key: "3x4", ratio: "3:4", w: 1080, h: 1440 },
  { key: "4x3", ratio: "4:3", w: 1440, h: 1080 },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ==================== 8 BRAND-NEW ORIGINAL DUAL-ASPECT DIRECTORS ==================== */}

      {/* 01A: 9:16 竖屏 · 真人上下分屏 (Udio/Suno 下载受限 vs MELO 12 分轨) */}
      <Composition<any, Orig01Props>
        id="Orig01A-9x16"
        component={Orig01ASplitUdio}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeSplitTimeline(d01a, 24).totalFrames}
        defaultProps={{ episode: d01a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d01a;
          return { fps: 24, durationInFrames: computeSplitTimeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig01Episode; ratio: CoverRatio }>
          key={`Orig01ACover-${d.key}`}
          id={`Orig01ACover-${d.key}`}
          component={Orig01ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d01a, ratio: d.ratio }}
        />
      ))}

      {/* 01B: 16:9 横屏 · 真人左右演播室分屏 (Google Lyria 4 按美元扣费 vs MELO) */}
      <Composition<any, Orig01Props>
        id="Orig01B-16x9"
        component={Orig01BSplitLyria}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={computeSplitTimeline(d01b, 24).totalFrames}
        defaultProps={{ episode: d01b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d01b;
          return { fps: 24, durationInFrames: computeSplitTimeline(ep, 24).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig01Episode; ratio: CoverRatio }>
          key={`Orig01BCover-${d.key}`}
          id={`Orig01BCover-${d.key}`}
          component={Orig01BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d01b, ratio: d.ratio }}
        />
      ))}

      {/* 02A: 16:9 横屏 · 无限画布斜向攀登世界 (汽水音乐上架合规商用版权) */}
      <Composition<any, Orig02AProps>
        id="Orig02A-16x9"
        component={Orig02ACanvasQishui}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d02a.totalFrames || 2179}
        defaultProps={{ episode: d02a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d02a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2179, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig02ACover-${d.key}`}
          id={`Orig02ACover-${d.key}`}
          component={Orig02ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 02B: 9:16 竖屏 · 纵向手账无限长卷穿梭 (合照和名字写成专属礼物歌) */}
      <Composition<any, Orig02BProps>
        id="Orig02B-9x16"
        component={Orig02BCanvasGift}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={d02b.totalFrames || 1733}
        defaultProps={{ episode: d02b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d02b;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1733, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig02BCover-${d.key}`}
          id={`Orig02BCover-${d.key}`}
          component={Orig02BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 03A: 16:9 横屏 · 复古像素办公室 RPG 年会反杀喜剧 */}
      <Composition<any, Orig03AProps>
        id="Orig03A-16x9"
        component={Orig03ARetroNianhui}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d03a.totalFrames || 1832}
        defaultProps={{ episode: d03a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d03a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1832, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig03ACover-${d.key}`}
          id={`Orig03ACover-${d.key}`}
          component={Orig03ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 03B: 9:16 竖屏 · 复古掌机香港维港跨年烟花大片 BGM 避坑 */}
      <Composition<any, Orig03BProps>
        id="Orig03B-9x16"
        component={Orig03BRetroFireworks}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={d03b.totalFrames || 1471}
        defaultProps={{ episode: d03b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d03b;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1471, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig03BCover-${d.key}`}
          id={`Orig03BCover-${d.key}`}
          component={Orig03BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 04A: 16:9 宽银幕 · 2.5D 电影画卷 (《太平年》《逐玉》国风民乐) */}
      <Composition<any, Orig04AProps>
        id="Orig04A-16x9"
        component={Orig04ACinemaTaipingnian}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d04a.totalFrames || 1251}
        defaultProps={{ episode: d04a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d04a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1251, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig04ACover-${d.key}`}
          id={`Orig04ACover-${d.key}`}
          component={Orig04ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 04B: 9:16 竖屏 · 2.5D 电影胶片画卷 (冬至归乡车票民谣) */}
      <Composition<any, Orig04BProps>
        id="Orig04B-9x16"
        component={Orig04BCinemaDongzhi}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={d04b.totalFrames || 939}
        defaultProps={{ episode: d04b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d04b;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 939, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig04BCover-${d.key}`}
          id={`Orig04BCover-${d.key}`}
          component={Orig04BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 05A: 16:9 宽银幕 · 复古几何纸艺电影散文 (AI 写歌与普通人的表达权 + 现场真生成 MELO 原声) */}
      <Composition<any, Orig05AProps>
        id="Orig05A-16x9"
        component={Orig05AOrigamiSong}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d05a.totalFrames || 2164}
        defaultProps={{ episode: d05a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d05a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2164, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig05ACover-${d.key}`}
          id={`Orig05ACover-${d.key}`}
          component={Orig05ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 06A: 16:9 横屏 · 暗调演播室真人口播 × 波普信息图深度拆解 (音乐账单与商用版权横评) */}
      <Composition<any, Orig06AProps>
        id="Orig06A-16x9"
        component={Orig06APopBriefing}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={computeOrig06Timeline(d06a).totalFrames}
        defaultProps={{ episode: d06a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d06a;
          return { fps: ep.fps || 24, durationInFrames: computeOrig06Timeline(ep).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig06AEpisode; ratio: CoverRatio }>
          key={`Orig06ACover-${d.key}`}
          id={`Orig06ACover-${d.key}`}
          component={Orig06ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d06a, ratio: d.ratio }}
        />
      ))}

      {/* ==================== HISTORICAL READ-ONLY EXAMPLES ==================== */}
      <Composition<any, H3SplitPopProps>
        id="H3SplitPop-9x16"
        component={H3SplitPopVideo}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeH3Timeline(defaultH3Split, 24).totalFrames}
        defaultProps={{ episode: defaultH3Split }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultH3Split;
          return { fps: 24, durationInFrames: computeH3Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      <Composition<any, CanvasFlowProps>
        id="CanvasFlow-16x9"
        component={CanvasFlowVideo}
        width={1920}
        height={1080}
        fps={defaultCanvasFlow.fps || 24}
        durationInFrames={defaultCanvasFlow.totalFrames || 2450}
        defaultProps={{ episode: defaultCanvasFlow }}
      />
      <Composition<any, StudioTacticalProps>
        id="StudioTactical-16x9"
        component={StudioTacticalVideo}
        width={1920}
        height={1080}
        fps={defaultStudioTactical.fps || 24}
        durationInFrames={defaultStudioTactical.totalFrames || 2494}
        defaultProps={{ episode: defaultStudioTactical }}
      />
      <Composition<any, ParallaxDocProps>
        id="ParallaxDoc-16x9"
        component={ParallaxDocVideo}
        width={1920}
        height={1080}
        fps={defaultParallax.fps || 24}
        durationInFrames={defaultParallax.totalFrames || 1361}
        defaultProps={{ episode: defaultParallax }}
      />
      <Composition<any, RetroArcadeProps>
        id="RetroArcade-16x9"
        component={RetroArcadeVideo}
        width={1920}
        height={1080}
        fps={defaultRetroArcade.fps || 24}
        durationInFrames={defaultRetroArcade.totalFrames || 1543}
        defaultProps={{ episode: defaultRetroArcade }}
      />
      <Composition<any, PocketUGCProps>
        id="PocketUGC-9x16"
        component={PocketUGCVideo}
        width={1080}
        height={1920}
        fps={defaultPocketUGC.fps || 24}
        durationInFrames={defaultPocketUGC.totalFrames || 1372}
        defaultProps={{ episode: defaultPocketUGC }}
      />

      {COVER_DIMS.map((d) => (
        <Still<any, PopHumanCoverProps>
          key={`PopCover-${d.key}`}
          id={`PopCover-${d.key}`}
          component={PopHumanCover}
          width={d.w}
          height={d.h}
          defaultProps={{ cover: DEFAULT_POP_COVER, ratio: d.ratio }}
        />
      ))}
      {COVER_DIMS.map((d) => (
        <Still<any, CoverProps>
          key={`Cover-${d.key}`}
          id={`Cover-${d.key}`}
          component={CoverCard}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: defaultEpisode, ratio: d.ratio }}
        />
      ))}
      <Composition<any, EpisodeVideoProps>
        id="Episode-16x9"
        component={EpisodeVideo}
        width={1920}
        height={1080}
        fps={defaultEpisode.fps || 30}
        durationInFrames={computeTotalFrames(defaultEpisode)}
        defaultProps={{ episode: defaultEpisode, aspect: "16:9" }}
      />
    </>
  );
};
