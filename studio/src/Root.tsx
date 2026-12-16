import React from "react";
import { Composition, Still } from "remotion";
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
import { CoverCard, type CoverProps } from "./scenes/CoverCard";
import { DEFAULT_POP_COVER, PopHumanCover, type PopHumanCoverProps } from "./scenes/PopHumanCover";
import type { EpisodeSpec } from "./types";

const defaultEpisode = sampleEpisode as EpisodeSpec;
const defaultCanvasFlow = canvasFlowEpisode as CanvasFlowEpisode;
const defaultStudioTactical = studioTacticalEpisode as StudioTacticalEpisode;
const defaultH3Split = h3SplitEpisode as unknown as H3SplitEpisode;
const defaultParallax = parallaxEpisode as ParallaxDocEpisode;
const defaultRetroArcade = retroArcadeEpisode as RetroArcadeEpisode;
const defaultPocketUGC = pocketUgcEpisode as PocketUGCEpisode;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 形态 01 · 9:16 真人出镜上下分屏（Nano Banana + 免费 MiniMax H3 + 波普杂志 + 线上真实 h.51melo.com 界面） */}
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

      {/* 形态 1 · 无限画布·边讲边画深度测评流 */}
      <Composition<any, CanvasFlowProps>
        id="CanvasFlow-16x9"
        component={CanvasFlowVideo}
        width={1920}
        height={1080}
        fps={defaultCanvasFlow.fps || 24}
        durationInFrames={defaultCanvasFlow.totalFrames || 2450}
        defaultProps={{ episode: defaultCanvasFlow }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultCanvasFlow;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2450, width: 1920, height: 1080 };
        }}
      />

      {/* 形态 2 · 暗黑战情混音台 × 官方旗舰流（蹭 Suno v6.1 + 高清暹罗猫 IP） */}
      <Composition<any, StudioTacticalProps>
        id="StudioTactical-16x9"
        component={StudioTacticalVideo}
        width={1920}
        height={1080}
        fps={defaultStudioTactical.fps || 24}
        durationInFrames={defaultStudioTactical.totalFrames || 2494}
        defaultProps={{ episode: defaultStudioTactical }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultStudioTactical;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2494, width: 1920, height: 1080 };
        }}
      />

      {/* 形态 3 · 2.5D 分层电影叙事流（Nano Banana 生图 × 国风民乐与方言） */}
      <Composition<any, ParallaxDocProps>
        id="ParallaxDoc-16x9"
        component={ParallaxDocVideo}
        width={1920}
        height={1080}
        fps={defaultParallax.fps || 24}
        durationInFrames={defaultParallax.totalFrames || 1361}
        defaultProps={{ episode: defaultParallax }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultParallax;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1361, width: 1920, height: 1080 };
        }}
      />

      {/* 形态 4 · 复古像素考古喜剧科普流 */}
      <Composition<any, RetroArcadeProps>
        id="RetroArcade-16x9"
        component={RetroArcadeVideo}
        width={1920}
        height={1080}
        fps={defaultRetroArcade.fps || 24}
        durationInFrames={defaultRetroArcade.totalFrames || 1543}
        defaultProps={{ episode: defaultRetroArcade }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultRetroArcade;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1543, width: 1920, height: 1080 };
        }}
      />

      {/* 形态 5 · 9:16 竖屏原生微信小程序手记流（小红书/视频号零广告感种草） */}
      <Composition<any, PocketUGCProps>
        id="PocketUGC-9x16"
        component={PocketUGCVideo}
        width={1080}
        height={1920}
        fps={defaultPocketUGC.fps || 24}
        durationInFrames={defaultPocketUGC.totalFrames || 1372}
        defaultProps={{ episode: defaultPocketUGC }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultPocketUGC;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1372, width: 1080, height: 1920 };
        }}
      />

      {/* 真人波普杂志 × 真实界面 4 尺寸高点击配套封面引擎（与 H3SplitPop 同视觉系） */}
      <Still<any, PopHumanCoverProps>
        id="PopCover-16x9"
        component={PopHumanCover}
        width={1920}
        height={1080}
        defaultProps={{ cover: DEFAULT_POP_COVER, ratio: "16:9" }}
      />
      <Still<any, PopHumanCoverProps>
        id="PopCover-9x16"
        component={PopHumanCover}
        width={1080}
        height={1920}
        defaultProps={{ cover: DEFAULT_POP_COVER, ratio: "9:16" }}
      />
      <Still<any, PopHumanCoverProps>
        id="PopCover-3x4"
        component={PopHumanCover}
        width={1080}
        height={1440}
        defaultProps={{ cover: DEFAULT_POP_COVER, ratio: "3:4" }}
      />
      <Still<any, PopHumanCoverProps>
        id="PopCover-4x3"
        component={PopHumanCover}
        width={1440}
        height={1080}
        defaultProps={{ cover: DEFAULT_POP_COVER, ratio: "4:3" }}
      />

      {/* 全社媒 4 尺寸高点击封面引擎（手绘 / 官方主号皮肤） */}
      <Still<any, CoverProps>
        id="Cover-16x9"
        component={CoverCard}
        width={1920}
        height={1080}
        defaultProps={{ episode: defaultEpisode, ratio: "16:9" }}
      />
      <Still<any, CoverProps>
        id="Cover-9x16"
        component={CoverCard}
        width={1080}
        height={1920}
        defaultProps={{ episode: defaultEpisode, ratio: "9:16" }}
      />
      <Still<any, CoverProps>
        id="Cover-3x4"
        component={CoverCard}
        width={1080}
        height={1440}
        defaultProps={{ episode: defaultEpisode, ratio: "3:4" }}
      />
      <Still<any, CoverProps>
        id="Cover-4x3"
        component={CoverCard}
        width={1440}
        height={1080}
        defaultProps={{ episode: defaultEpisode, ratio: "4:3" }}
      />

      {/* Legacy fallback */}
      <Composition<any, EpisodeVideoProps>
        id="Episode-16x9"
        component={EpisodeVideo}
        width={1920}
        height={1080}
        fps={defaultEpisode.fps || 30}
        durationInFrames={computeTotalFrames(defaultEpisode)}
        defaultProps={{ episode: defaultEpisode, aspect: "16:9" }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultEpisode;
          return { fps: ep.fps || 30, durationInFrames: computeTotalFrames(ep), width: 1920, height: 1080 };
        }}
      />
    </>
  );
};
