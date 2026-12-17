import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FilmGrainOverlay, MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import {
  BriefingSubtitle,
  POP_FONT,
  POP_PALETTE,
  PopBigQuestionStage,
  PopCard,
  PopChapterDivider,
  PopCircularHostPiP,
  PopHighlighter,
  PopMagnifierSweep,
  PopStamp,
  PopSticker,
  PopWatercolorBackdrop,
  getActiveCueClause,
  splitTimedClauses,
} from "../components/PopBriefingPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface PopCueItem {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  padSec?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface PopH3Clip {
  id: string;
  duration: number;
  spokenLine: string;
  localFile?: string;
  actualDurationSec?: number;
  subtitles?: Array<{ startRatio: number; endRatio: number; text: string }>;
}

export interface Orig06AEpisode {
  id: string;
  fps: number;
  presenterLocalFile?: string;
  presenterCutoutFile?: string;
  cues: PopCueItem[];
  clips: PopH3Clip[];
}

export type Orig06AProps = {
  episode: Orig06AEpisode;
};

export interface PopSegmentSpan {
  key: string;
  from: number;
  durationInFrames: number;
}

export interface Orig06Timeline {
  fps: number;
  totalFrames: number;
  spans: Record<string, PopSegmentSpan>;
  srtEntries: Array<{ startSec: number; endSec: number; text: string }>;
}

/** Compute exact frame-accurate timeline from synthesized cues + trimmed H3 clips */
export function computeOrig06Timeline(episode: Orig06AEpisode): Orig06Timeline {
  const fps = episode.fps || 24;
  const cueMap = new Map(episode.cues.map((c) => [c.id, c]));
  const clipMap = new Map(episode.clips.map((c) => [c.id, c]));

  const cueFrames = (id: string, fallbackSec: number) => {
    const c = cueMap.get(id);
    if (c?.totalFrames && c.totalFrames > 0) return c.totalFrames;
    const sec = (c?.durationSec ?? fallbackSec) + (c?.padSec ?? 0.22);
    return Math.max(12, Math.round(sec * fps));
  };
  const clipFrames = (id: string, fallbackSec: number) => {
    const cl = clipMap.get(id);
    const sec = cl?.actualDurationSec ?? cl?.duration ?? fallbackSec;
    return Math.max(24, Math.round(sec * fps));
  };

  const order: Array<{ key: string; frames: number; type: "cue" | "clip" | "fixed" }> = [
    { key: "c01", frames: cueFrames("c01", 6.2), type: "cue" },
    { key: "c02", frames: cueFrames("c02", 7.0), type: "cue" },
    { key: "c03", frames: cueFrames("c03", 7.9), type: "cue" },
    { key: "h01", frames: clipFrames("h01", 7.8), type: "clip" },
    { key: "c04", frames: cueFrames("c04", 4.3), type: "cue" },
    { key: "c05", frames: cueFrames("c05", 4.8), type: "cue" },
    { key: "c06", frames: cueFrames("c06", 4.2), type: "cue" },
    { key: "ch01", frames: Math.round(1.25 * fps), type: "fixed" },
    { key: "c07", frames: cueFrames("c07", 11.1), type: "cue" },
    { key: "c08", frames: cueFrames("c08", 9.5), type: "cue" },
    { key: "h02", frames: clipFrames("h02", 6.8), type: "clip" },
    { key: "ch02", frames: Math.round(1.15 * fps), type: "fixed" },
    { key: "c09", frames: cueFrames("c09", 12.3), type: "cue" },
    { key: "c10", frames: cueFrames("c10", 15.7), type: "cue" },
    { key: "h03", frames: clipFrames("h03", 6.8), type: "clip" },
    { key: "song", frames: Math.round(7.6 * fps), type: "fixed" },
    { key: "h04", frames: clipFrames("h04", 7.8), type: "clip" },
    { key: "h05", frames: clipFrames("h05", 7.8), type: "clip" },
    { key: "outroTail", frames: Math.round(0.75 * fps), type: "fixed" },
  ];

  let cursor = 0;
  const spans: Record<string, PopSegmentSpan> = {};
  const srtEntries: Array<{ startSec: number; endSec: number; text: string }> = [];

  for (const item of order) {
    spans[item.key] = { key: item.key, from: cursor, durationInFrames: item.frames };
    if (item.type === "cue") {
      const c = cueMap.get(item.key);
      if (c?.text) {
        const durSec = c.durationSec ?? item.frames / fps;
        for (const cl of splitTimedClauses(c.text, durSec, 23)) {
          srtEntries.push({
            startSec: cursor / fps + cl.startSec,
            endSec: cursor / fps + cl.endSec,
            text: cl.text,
          });
        }
      }
    } else if (item.type === "clip") {
      const cl = clipMap.get(item.key);
      const durSec = item.frames / fps;
      if (cl?.subtitles?.length) {
        for (const sub of cl.subtitles) {
          srtEntries.push({
            startSec: cursor / fps + durSec * sub.startRatio,
            endSec: cursor / fps + durSec * sub.endRatio,
            text: sub.text,
          });
        }
      } else if (cl?.spokenLine) {
        srtEntries.push({ startSec: cursor / fps, endSec: cursor / fps + durSec, text: cl.spokenLine });
      }
    }
    cursor += item.frames;
  }

  return { fps, totalFrames: cursor, spans, srtEntries };
}

/** Helper to render live H3 studio host clip with subtle broadcast zoom / jump-cut framing */
const StudioHostAct: React.FC<{
  clip: PopH3Clip;
  durationInFrames: number;
  punchCutAtRatio?: number;
  startScale?: number;
  endScale?: number;
  showOutroTag?: boolean;
}> = ({
  clip,
  durationInFrames,
  punchCutAtRatio = 0.5,
  startScale = 1.0,
  endScale = 1.04,
  showOutroTag = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const punchFrame = Math.round(durationInFrames * punchCutAtRatio);
  const isPunched = punchCutAtRatio < 0.95 && frame >= punchFrame;
  const smoothScale = isPunched
    ? interpolate(frame, [punchFrame, durationInFrames], [1.08, 1.11], { extrapolateRight: "clamp" })
    : interpolate(frame, [0, punchFrame], [startScale, endScale], { extrapolateRight: "clamp" });

  const activeSub =
    clip.subtitles?.find((s) => {
      const r = frame / Math.max(1, durationInFrames);
      return r >= s.startRatio && r < s.endRatio;
    })?.text ?? clip.spokenLine;

  const tagPop = spring({
    frame: Math.max(0, frame - Math.round(durationInFrames * 0.56)),
    fps,
    config: { damping: 14, stiffness: 165 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#140D10", overflow: "hidden" }}>
      {clip.localFile ? (
        <Video
          src={staticFile(clip.localFile)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${smoothScale})`,
            transformOrigin: "49% 30%",
          }}
        />
      ) : null}

      {/* Clean bottom vignette for effortless subtitle readability */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "linear-gradient(180deg, rgba(10,6,8,0) 68%, rgba(10,6,8,0.56) 100%)",
        }}
      />

      {showOutroTag && frame >= Math.round(durationInFrames * 0.56) ? (
        <div
          style={{
            position: "absolute",
            right: 76,
            top: 76,
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            border: `3px solid ${POP_PALETTE.navy}`,
            borderRadius: 20,
            padding: "16px 28px",
            boxShadow: `7px 8px 0px ${POP_PALETTE.navy}`,
            transform: `scale(${interpolate(tagPop, [0, 1], [0.7, 1])})`,
            opacity: tagPop,
            fontFamily: POP_FONT,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 700, color: POP_PALETTE.cobalt, letterSpacing: "0.08em" }}>
            每日零点自动送免费积分
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, color: POP_PALETTE.navy }}>全端搜索 · MELO 音乐</div>
        </div>
      ) : null}

      <BriefingSubtitle text={activeSub} bottom={30} />
    </AbsoluteFill>
  );
};

/** Cold Open Act 1: Commercial BGM license invoice under real optical magnifying glass */
const ColdOpenBill1: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Sweep right across the document and lock dead-center onto "¥299 / 首"
  const lensX = interpolate(frame, [0, 32, 78, durationInFrames], [1140, 1575, 1595, 1585], {
    extrapolateRight: "clamp",
  });
  const lensY = interpolate(frame, [0, 32, 78, durationInFrames], [370, 642, 642, 638], {
    extrapolateRight: "clamp",
  });
  const pricePop = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 12, stiffness: 210 } });

  const renderInvoice = () => (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #EEF2F9 0%, #E2E8F0 100%)",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingRight: 110,
        paddingBottom: 60,
        fontFamily: POP_FONT,
      }}
    >
      {/* Subtle architectural paper grid */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(20,33,61,0.09) 1.5px, transparent 1.5px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div
        style={{
          width: 1120,
          backgroundColor: "#FFFFFF",
          border: `3.5px solid ${POP_PALETTE.navy}`,
          borderRadius: 24,
          padding: "44px 52px",
          boxShadow: "0 28px 65px rgba(15,23,42,0.16)",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px dashed #CBD5E1", paddingBottom: 20 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#64748B", letterSpacing: "0.08em" }}>
              ROYALTY-FREE COMMERCIAL LICENSE
            </div>
            <div style={{ fontSize: 42, fontWeight: 900, color: POP_PALETTE.navy, marginTop: 4 }}>
              商用背景音乐 · 单曲授权结算单
            </div>
          </div>
          <div style={{ backgroundColor: "#F1F5F9", border: `2px solid ${POP_PALETTE.navy}`, borderRadius: 12, padding: "8px 18px", fontSize: 22, fontWeight: 800, color: POP_PALETTE.navy }}>
            单次授权
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, fontSize: 26, color: "#334155", fontWeight: 600 }}>
          <div style={{ backgroundColor: "#F8FAFC", padding: "18px 24px", borderRadius: 14 }}>
            <div style={{ fontSize: 19, color: "#64748B" }}>授权使用范围</div>
            <div style={{ color: POP_PALETTE.navy, fontWeight: 800, marginTop: 6 }}>仅限单条视频 · 单一项目</div>
          </div>
          <div style={{ backgroundColor: "#F8FAFC", padding: "18px 24px", borderRadius: 14 }}>
            <div style={{ fontSize: 19, color: "#64748B" }}>二次剪辑 / 发行权</div>
            <div style={{ color: POP_PALETTE.coral, fontWeight: 800, marginTop: 6 }}>不支持分轨 · 不可发行歌曲</div>
          </div>
        </div>

        <div
          style={{
            marginTop: 8,
            backgroundColor: "#FFF1F2",
            border: `3px solid ${POP_PALETTE.coral}`,
            borderRadius: 18,
            padding: "24px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: POP_PALETTE.coral }}>单首标准商用授权价</div>
            <div style={{ fontSize: 19, color: "#64748B", marginTop: 4 }}>多条视频需按曲目单独另购授权</div>
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: POP_PALETTE.navy, letterSpacing: "-0.02em" }}>
            ¥299<span style={{ fontSize: 28, fontWeight: 700, color: "#64748B" }}> / 首</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill>
      <PopMagnifierSweep lensX={lensX} lensY={lensY} radius={205} zoom={1.45} renderScene={renderInvoice} />
      {frame >= 42 ? (
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 340,
            zIndex: 35,
            transform: `scale(${interpolate(pricePop, [0, 1], [0.45, 1])}) rotate(-3deg)`,
            opacity: pricePop,
            fontFamily: POP_FONT,
          }}
        >
          <div
            style={{
              fontSize: 126,
              fontWeight: 900,
              color: "#FFFFFF",
              WebkitTextStroke: `5px ${POP_PALETTE.navy}`,
              textShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
              lineHeight: 1.02,
            }}
          >
            ¥300
          </div>
          <div
            style={{
              marginTop: 14,
              display: "inline-block",
              backgroundColor: POP_PALETTE.lemon,
              color: POP_PALETTE.navy,
              border: `3px solid ${POP_PALETTE.navy}`,
              borderRadius: 14,
              padding: "8px 22px",
              fontSize: 30,
              fontWeight: 900,
              boxShadow: `6px 6px 0px ${POP_PALETTE.navy}`,
            }}
          >
            只够用 1 条视频！
          </div>
        </div>
      ) : null}
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Cold Open Act 2: Overseas AI music subscription pricing tag under magnifying glass */
const ColdOpenBill2: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Glide cleanly from Premier "$30 / 月" over to Pro "每月限下载 20 首"!
  const lensX = interpolate(frame, [0, 34, 88, durationInFrames], [1500, 1470, 965, 955], {
    extrapolateRight: "clamp",
  });
  const lensY = interpolate(frame, [0, 34, 88, durationInFrames], [470, 520, 608, 605], {
    extrapolateRight: "clamp",
  });
  const pricePop = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 12, stiffness: 210 } });

  const renderPricing = () => (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #EFF6FF 0%, #F1F5F9 100%)",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingRight: 110,
        paddingBottom: 60,
        fontFamily: POP_FONT,
      }}
    >
      <div
        style={{
          width: 1120,
          backgroundColor: "#FFFFFF",
          border: `3.5px solid ${POP_PALETTE.navy}`,
          borderRadius: 26,
          padding: "42px 50px",
          boxShadow: "0 28px 65px rgba(15,23,42,0.16)",
        }}
      >
        <div style={{ fontSize: 38, fontWeight: 900, color: POP_PALETTE.navy, marginBottom: 28 }}>
          海外主流 AI 写歌软件 · 2026 订阅价签
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
          <div style={{ border: `3px solid ${POP_PALETTE.navy}`, borderRadius: 20, padding: "26px 28px", backgroundColor: "#F8FAFC" }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: POP_PALETTE.navy }}>Pro 会员</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: POP_PALETTE.cobalt, marginTop: 10 }}>
              $10 <span style={{ fontSize: 24, color: "#64748B" }}>/ 月</span>
            </div>
            <div style={{ marginTop: 18, backgroundColor: "#FFE4E6", border: `2.5px solid ${POP_PALETTE.coral}`, borderRadius: 12, padding: "12px 16px", fontSize: 24, fontWeight: 900, color: POP_PALETTE.coral }}>
              每月限下载 20 首
            </div>
            <div style={{ marginTop: 12, fontSize: 20, color: "#64748B", fontWeight: 600 }}>需海外外币卡结算</div>
          </div>

          <div style={{ border: `3.5px solid ${POP_PALETTE.coral}`, borderRadius: 20, padding: "26px 28px", backgroundColor: "#FFF1F2" }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: POP_PALETTE.navy }}>Premier 会员</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: POP_PALETTE.coral, marginTop: 10 }}>
              $30 <span style={{ fontSize: 24, color: "#64748B" }}>/ 月</span>
            </div>
            <div style={{ marginTop: 18, backgroundColor: "#FFFFFF", border: `2.5px solid ${POP_PALETTE.navy}`, borderRadius: 12, padding: "12px 16px", fontSize: 24, fontWeight: 900, color: POP_PALETTE.navy }}>
              约合人民币 ¥218 / 月
            </div>
            <div style={{ marginTop: 12, fontSize: 20, color: POP_PALETTE.coral, fontWeight: 800 }}>同样有月度下载封顶</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill>
      <PopMagnifierSweep lensX={lensX} lensY={lensY} radius={205} zoom={1.45} renderScene={renderPricing} />
      {frame >= 42 ? (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 335,
            zIndex: 35,
            transform: `scale(${interpolate(pricePop, [0, 1], [0.45, 1])}) rotate(-3deg)`,
            opacity: pricePop,
            fontFamily: POP_FONT,
          }}
        >
          <div
            style={{
              fontSize: 102,
              fontWeight: 900,
              color: "#FFFFFF",
              WebkitTextStroke: `5px ${POP_PALETTE.navy}`,
              textShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
              lineHeight: 1.06,
            }}
          >
            ≈¥218/月
          </div>
          <PopSticker text="Pro 还限下载 20 首!" delayFrames={54} rotateDeg={-5} style={{ marginTop: 18, fontSize: 28 }} />
        </div>
      ) : null}
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Cold Open Act 3: Copyright claim risk warning under magnifying glass */
const ColdOpenBill3: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lensX = interpolate(frame, [0, 42, 105, durationInFrames], [1080, 1460, 1480, 1470], {
    extrapolateRight: "clamp",
  });
  const lensY = interpolate(frame, [0, 42, 105, durationInFrames], [430, 650, 655, 650], {
    extrapolateRight: "clamp",
  });
  const pricePop = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 12, stiffness: 220 } });

  const renderNotice = () => (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #FEF2F2 0%, #F1F5F9 100%)",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingRight: 110,
        paddingBottom: 60,
        fontFamily: POP_FONT,
      }}
    >
      <div
        style={{
          width: 1120,
          backgroundColor: "#FFFFFF",
          border: `3.5px solid ${POP_PALETTE.navy}`,
          borderRadius: 24,
          padding: "44px 54px",
          boxShadow: "0 28px 65px rgba(15,23,42,0.16)",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ backgroundColor: POP_PALETTE.coral, color: "#FFFFFF", fontSize: 24, fontWeight: 900, padding: "6px 18px", borderRadius: 10 }}>
            合规警示
          </div>
          <div style={{ fontSize: 38, fontWeight: 900, color: POP_PALETTE.navy }}>
            短视频配乐常见版权投诉风险
          </div>
        </div>

        <div style={{ fontSize: 27, lineHeight: 1.68, color: "#334155", fontWeight: 600 }}>
          <div>1. 司法实践中，侵权认定不以“只用了十几秒”免责，截取标志性副歌即可能构成侵权。</div>
          <div>2. 音乐 App 个人 VIP 仅限个人收听，绝不等于商业视频配乐授权。</div>
        </div>

        <div
          style={{
            backgroundColor: "#FFF1F2",
            border: `3px solid ${POP_PALETTE.coral}`,
            borderRadius: 18,
            padding: "24px 30px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: 25, fontWeight: 800, color: POP_PALETTE.navy }}>商用背景音侵权和解 / 判赔区间</div>
          <div style={{ fontSize: 52, fontWeight: 900, color: POP_PALETTE.coral }}>数千 ~ 30,000 元</div>
        </div>
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill>
      <PopMagnifierSweep lensX={lensX} lensY={lensY} radius={205} zoom={1.45} renderScene={renderNotice} />
      {frame >= 52 ? (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 330,
            zIndex: 35,
            transform: `scale(${interpolate(pricePop, [0, 1], [0.45, 1])}) rotate(-3deg)`,
            opacity: pricePop,
            fontFamily: POP_FONT,
          }}
        >
          <div
            style={{
              fontSize: 108,
              fontWeight: 900,
              color: POP_PALETTE.coral,
              WebkitTextStroke: `4px ${POP_PALETTE.navy}`,
              textShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
              lineHeight: 1.08,
            }}
          >
            索赔 3 万
          </div>
          <PopStamp text="侵权红线" delayFrames={66} rotateDeg={-10} style={{ marginTop: 18, fontSize: 32 }} />
        </div>
      ) : null}
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Chapter 01 Infographic A: Growing 4-bar cost comparison chart */
const CostChartAct: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bars = [
    { label: "外包定制编曲", valueText: "¥3,000+", sub: "按首计费 · 周期长", h: 325, color: "#64748B", delay: 22 },
    { label: "单买 10 首版权", valueText: "¥2,000+", sub: "仅限单次授权", h: 268, color: POP_PALETTE.cobalt, delay: 62 },
    { label: "Suno Premier", valueText: "¥218/月", sub: "美元卡 · 限下 60 首", h: 175, color: "#F59E0B", delay: 112 },
    { label: "MELO 音乐", valueText: "¥58/月", sub: "完整商用 · 每日送积分", h: 96, color: POP_PALETTE.coral, delay: 162, highlight: true },
  ];

  return (
    <AbsoluteFill>
      <PopWatercolorBackdrop />
      <AbsoluteFill style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", paddingBottom: 92 }}>
        <PopCard
          title="2026 写歌与商用配乐 · 账单横评"
          sourceLabel="数据参考：2026 公开订阅定价与版权市场调研"
          width={1560}
          height={690}
          style={{ padding: "64px 72px 54px 72px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 42, alignItems: "end", height: 470 }}>
            {bars.map((bar, idx) => {
              const local = Math.max(0, frame - bar.delay);
              const grow = spring({ frame: local, fps, config: { damping: 14, stiffness: 120 } });
              const barH = Math.max(8, bar.h * grow);
              return (
                <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                  {bar.highlight && frame >= bar.delay + 14 ? (
                    <PopSticker text="每天还送免费积分!" delayFrames={bar.delay + 14} rotateDeg={-6} style={{ marginBottom: 14, fontSize: 22 }} />
                  ) : null}
                  <div
                    style={{
                      fontSize: bar.highlight ? 44 : 36,
                      fontWeight: 900,
                      color: bar.highlight ? POP_PALETTE.coral : POP_PALETTE.navy,
                      marginBottom: 12,
                      opacity: interpolate(grow, [0.2, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                    }}
                  >
                    {bar.valueText}
                  </div>
                  <div
                    style={{
                      width: "78%",
                      height: barH,
                      backgroundColor: bar.color,
                      border: `3.5px solid ${POP_PALETTE.navy}`,
                      borderRadius: "18px 18px 6px 6px",
                      boxShadow: `6px 6px 0px ${POP_PALETTE.navy}`,
                    }}
                  />
                  <div style={{ width: "100%", height: 3, backgroundColor: POP_PALETTE.navy, marginTop: 14, opacity: 0.25 }} />
                  <div style={{ fontSize: 28, fontWeight: 900, color: POP_PALETTE.navy, marginTop: 14 }}>{bar.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: bar.highlight ? POP_PALETTE.coral : "#64748B", marginTop: 4 }}>
                    {bar.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </PopCard>
      </AbsoluteFill>
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Chapter 01 Infographic B: 3-box Pop equation card + slanted coral stamp */
const EquationCompareAct: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c1 = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const c2 = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 14, stiffness: 150 } });
  const c3 = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 13, stiffness: 160 } });

  return (
    <AbsoluteFill>
      <PopWatercolorBackdrop />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 92,
          gap: 32,
          fontFamily: POP_FONT,
        }}
      >
        {/* Box 1 */}
        <div
          style={{
            width: 440,
            height: 520,
            backgroundColor: "#FFFFFF",
            border: `3.5px solid ${POP_PALETTE.navy}`,
            borderRadius: 28,
            boxShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
            padding: "54px 36px 36px",
            position: "relative",
            transform: `scale(${interpolate(c1, [0, 1], [0.85, 1])})`,
            opacity: c1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ position: "absolute", top: -24, left: "50%", transform: "translateX(-50%)", backgroundColor: "#475569", color: "#FFF", border: `3px solid ${POP_PALETTE.navy}`, borderRadius: 999, padding: "6px 26px", fontSize: 25, fontWeight: 900, whiteSpace: "nowrap" }}>
            海外工具常见账单
          </div>
          <div style={{ fontSize: 66, fontWeight: 900, color: "#475569", textAlign: "center", marginTop: 18 }}>¥218/月</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, fontSize: 25, fontWeight: 700, color: "#334155" }}>
            <div style={{ backgroundColor: "#F1F5F9", padding: "14px 18px", borderRadius: 14 }}>✕ 美元结算 · 需外币卡</div>
            <div style={{ backgroundColor: "#F1F5F9", padding: "14px 18px", borderRadius: 14 }}>✕ Pro 版限下 20 首</div>
            <div style={{ backgroundColor: "#F1F5F9", padding: "14px 18px", borderRadius: 14 }}>✕ 免费版禁止商用</div>
          </div>
        </div>

        {/* VS Circle */}
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: "50%",
            backgroundColor: POP_PALETTE.lemon,
            border: `3.5px solid ${POP_PALETTE.navy}`,
            boxShadow: `4px 5px 0px ${POP_PALETTE.navy}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
            fontWeight: 900,
            color: POP_PALETTE.navy,
            flexShrink: 0,
          }}
        >
          VS
        </div>

        {/* Box 2 */}
        <div
          style={{
            width: 470,
            height: 550,
            backgroundColor: "#FFFBFB",
            border: `4px solid ${POP_PALETTE.navy}`,
            borderRadius: 28,
            boxShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
            padding: "56px 36px 36px",
            position: "relative",
            transform: `scale(${interpolate(c2, [0, 1], [0.85, 1])})`,
            opacity: c2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ position: "absolute", top: -24, left: "50%", transform: "translateX(-50%)", backgroundColor: POP_PALETTE.coral, color: "#FFF", border: `3px solid ${POP_PALETTE.navy}`, borderRadius: 999, padding: "6px 28px", fontSize: 26, fontWeight: 900, whiteSpace: "nowrap" }}>
            国产全能 · MELO 音乐
          </div>
          <div style={{ fontSize: 82, fontWeight: 900, color: POP_PALETTE.coral, textAlign: "center", marginTop: 10 }}>¥58/月</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, fontSize: 26, fontWeight: 800, color: POP_PALETTE.navy }}>
            <div style={{ backgroundColor: "#FFE4E6", padding: "14px 18px", borderRadius: 14 }}>✓ 会员享完整商用版权</div>
            <div style={{ backgroundColor: "#FEF9C3", padding: "14px 18px", borderRadius: 14 }}>✓ 每日零点自动送免费积分</div>
            <div style={{ backgroundColor: "#DBEAFE", padding: "14px 18px", borderRadius: 14 }}>✓ 国内直连不排队 · 零外币卡</div>
          </div>
        </div>

        {/* = Circle */}
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: "50%",
            backgroundColor: POP_PALETTE.cobalt,
            border: `3.5px solid ${POP_PALETTE.navy}`,
            boxShadow: `4px 5px 0px ${POP_PALETTE.navy}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
            fontWeight: 900,
            color: "#FFFFFF",
            flexShrink: 0,
            opacity: c3,
          }}
        >
          =
        </div>

        {/* Box 3 */}
        <div
          style={{
            width: 440,
            height: 520,
            backgroundColor: "#FFFFFF",
            border: `3.5px solid ${POP_PALETTE.navy}`,
            borderRadius: 28,
            boxShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
            padding: "54px 34px 36px",
            position: "relative",
            transform: `scale(${interpolate(c3, [0, 1], [0.85, 1])})`,
            opacity: c3,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ position: "absolute", top: -24, left: "50%", transform: "translateX(-50%)", backgroundColor: POP_PALETTE.cobalt, color: "#FFF", border: `3px solid ${POP_PALETTE.navy}`, borderRadius: 999, padding: "6px 26px", fontSize: 25, fontWeight: 900, whiteSpace: "nowrap" }}>
            创作者到手权益
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, color: POP_PALETTE.navy, textAlign: "center", lineHeight: 1.35, marginTop: 18 }}>
            商单配乐
            <br />+ 音乐平台发行
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 24, fontWeight: 800, color: POP_PALETTE.cobalt }}>
            <div style={{ backgroundColor: "#EFF6FF", padding: "14px 18px", borderRadius: 14 }}>★ 12 分轨无损 WAV + MIDI</div>
            <div style={{ backgroundColor: "#EFF6FF", padding: "14px 18px", borderRadius: 14 }}>★ QQ / 网易云 / 汽水合规发</div>
          </div>
        </div>

        {/* Slanted Coral Stamp slamming onto the top-right */}
        <div style={{ position: "absolute", right: 110, top: 82, zIndex: 30 }}>
          <PopStamp text="月卡 ¥58 · 完整商用" delayFrames={118} rotateDeg={-10} />
        </div>
      </AbsoluteFill>
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Signature Move: Circular live H3 Host PiP floating side-by-side over compliance platform matrix! */
const CircularPiPCommentaryAct: React.FC<{ clip: PopH3Clip; durationInFrames: number }> = ({ clip, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const activeSub =
    clip.subtitles?.find((s) => {
      const r = frame / Math.max(1, durationInFrames);
      return r >= s.startRatio && r < s.endRatio;
    })?.text ?? clip.spokenLine;

  const platforms = [
    { name: "抖音 / B站 / 小红书", desc: "短视频与商单合规商用配乐", delay: 16, bg: "#DBEAFE" },
    { name: "QQ音乐 / 网易云 / 汽水音乐", desc: "会员作品直接发行上架各大音乐平台", delay: 46, bg: "#FFE4E6" },
    { name: "国内主体 · 法律合规存证", desc: "适配大陆著作权法，告别跨国版权盲区", delay: 78, bg: "#FEF9C3" },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: POP_FONT }}>
      <PopWatercolorBackdrop />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          padding: "0 120px 92px",
        }}
      >
        {/* Left: Live Circular H3 Host PiP Bubble! */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, flexShrink: 0 }}>
          {clip.localFile ? <PopCircularHostPiP videoSrc={clip.localFile} size={420} zoom={1.55} /> : null}
          <div
            style={{
              backgroundColor: POP_PALETTE.navy,
              color: "#FFFFFF",
              borderRadius: 999,
              padding: "10px 28px",
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.06em",
            }}
          >
            划重点 · 纯国产合规发行
          </div>
        </div>

        {/* Right: Pop Card listing verified compliance channels */}
        <PopCard title="MELO 会员商用版权覆盖" width={920} style={{ padding: "64px 48px 44px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {platforms.map((p, i) => {
              const local = Math.max(0, frame - p.delay);
              const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 170 } });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    backgroundColor: p.bg,
                    border: `3px solid ${POP_PALETTE.navy}`,
                    borderRadius: 20,
                    padding: "22px 28px",
                    boxShadow: `6px 6px 0px ${POP_PALETTE.navy}`,
                    transform: `translateX(${interpolate(pop, [0, 1], [60, 0])}px)`,
                    opacity: pop,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      backgroundColor: POP_PALETTE.navy,
                      color: POP_PALETTE.lemon,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 30,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    ✓
                  </div>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: POP_PALETTE.navy }}>{p.name}</div>
                    <div style={{ fontSize: 23, fontWeight: 600, color: "#334155", marginTop: 4 }}>{p.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </PopCard>
      </AbsoluteFill>
      <BriefingSubtitle text={activeSub} bottom={26} />
    </AbsoluteFill>
  );
};

/** Chapter 02 Act A: Cascading comment cards + animated yellow highlighter sweep */
const CommentsHighlightAct: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const comments = [
    {
      user: "@熬夜剪辑小周 · 短视频博主",
      tag: "痛点 #1",
      avatarBg: POP_PALETTE.cobalt,
      offsetX: -140,
      delay: 24,
      hlStart: 56,
      before: "海外免费版不能商用，付费 Pro 又卡死每月 20 首，刚剪顺手 ",
      highlight: "下载次数就见底",
      after: " 了……",
    },
    {
      user: "@编曲打工人阿凯 · 独立创作者",
      tag: "痛点 #2",
      avatarBg: POP_PALETTE.coral,
      offsetX: 120,
      delay: 98,
      hlStart: 132,
      before: "主歌挺满意，副歌差一口气，结果没法定向改，只能 ",
      highlight: "整首重抽盲盒",
      after: " 赌运气。",
    },
    {
      user: "@国风后期阿林 · B站UP主",
      tag: "痛点 #3",
      avatarBg: "#0F766E",
      offsetX: -70,
      delay: 174,
      hlStart: 206,
      before: "一写中文歌或者二胡古筝，咬字和民乐就怪怪的，一听就是 ",
      highlight: "一股洋罐头味",
      after: "！",
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: POP_FONT }}>
      <PopWatercolorBackdrop />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          paddingBottom: 108,
        }}
      >
        <div
          style={{
            backgroundColor: POP_PALETTE.cobalt,
            color: "#FFFFFF",
            border: `3px solid ${POP_PALETTE.navy}`,
            borderRadius: 999,
            padding: "8px 34px",
            fontSize: 28,
            fontWeight: 900,
            boxShadow: `5px 6px 0px ${POP_PALETTE.navy}`,
            marginBottom: 4,
          }}
        >
          创作者评论区 · 高频怨念 TOP 3
        </div>

        {comments.map((c, idx) => {
          const local = Math.max(0, frame - c.delay);
          const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 170 } });
          return (
            <div
              key={idx}
              style={{
                width: 1180,
                backgroundColor: "#FFFFFF",
                border: `3.5px solid ${POP_PALETTE.navy}`,
                borderRadius: 24,
                padding: "24px 36px",
                boxShadow: `9px 10px 0px ${POP_PALETTE.navy}`,
                transform: `translateX(${c.offsetX + interpolate(pop, [0, 1], [120, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
                opacity: frame >= c.delay ? pop : 0,
                display: "flex",
                alignItems: "flex-start",
                gap: 24,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  backgroundColor: c.avatarBg,
                  border: `3px solid ${POP_PALETTE.navy}`,
                  color: "#FFFFFF",
                  fontSize: 28,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {idx + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#64748B" }}>{c.user}</div>
                  <div style={{ backgroundColor: "#FFE4E6", color: POP_PALETTE.coral, border: `2px solid ${POP_PALETTE.navy}`, borderRadius: 999, padding: "2px 14px", fontSize: 18, fontWeight: 900 }}>
                    {c.tag}
                  </div>
                </div>
                <div style={{ fontSize: 30, fontWeight: 800, color: POP_PALETTE.navy, lineHeight: 1.48 }}>
                  {c.before}
                  <PopHighlighter startFrame={c.hlStart} durationFrames={16}>
                    {c.highlight}
                  </PopHighlighter>
                  {c.after}
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Chapter 02 Act B: Authentic live h.51melo.com captures + 4 Pop capability cards side-by-side */
const RealUIWalkthroughAct: React.FC<{ cue: PopCueItem; durationInFrames: number }> = ({ cue, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneEnter = spring({ frame, fps, config: { damping: 16, stiffness: 135 } });
  const showComposer = frame >= Math.round(durationInFrames * 0.34);

  const features = [
    { idx: "01", title: "多模态直觉成歌 · 零英文参数", desc: "打句话、传张照片、甚至哼两句，直接生成完整歌曲", delay: 28, accent: POP_PALETTE.cobalt },
    { idx: "02", title: "多轮对话局部精修 · 告别盲盒", desc: "像跟音乐制作人聊天一样改某一段，历史版本全保留", delay: 112, accent: POP_PALETTE.coral },
    { idx: "03", title: "最高 12 分轨无损 WAV + MIDI", desc: "支持简谱 / 五线谱导出，单首最长 8 分钟大歌直接进宿主", delay: 192, accent: POP_PALETTE.navy },
    { idx: "04", title: "21 语种 + 6 方言 + 8 国风民乐", desc: "二胡琵琶唢呐古筝精调，手机与电脑全端一致无阉割", delay: 270, accent: "#0F766E" },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: POP_FONT }}>
      <PopWatercolorBackdrop />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          padding: "0 110px 92px",
        }}
      >
        {/* Left: Real Live Phone Screenshot (h.51melo.com — ZERO fake hand-drawn UI!) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            transform: `translateY(${interpolate(phoneEnter, [0, 1], [60, 0])}px)`,
            opacity: phoneEnter,
            flexShrink: 0,
          }}
        >
          <RealLivePhone
            src={showComposer ? "real_ui/real_02_composer.png" : "real_ui/real_01_daily_free.png"}
            width={368}
            height={740}
            rotate={showComposer ? 1.2 : -1.5}
            borderColor={POP_PALETTE.navy}
            shadowColor="rgba(20, 33, 61, 0.28)"
          />
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: `2.5px solid ${POP_PALETTE.navy}`,
              borderRadius: 999,
              padding: "6px 22px",
              fontSize: 20,
              fontWeight: 800,
              color: POP_PALETTE.navy,
              boxShadow: `4px 4px 0px ${POP_PALETTE.navy}`,
            }}
          >
            {showComposer ? "实拍界面 · 随心多模态写歌" : "实拍界面 · 每日零点自动送 50 积分"}
          </div>
        </div>

        {/* Right: 4 Crisp Pop Evidence Cards */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: POP_PALETTE.navy, marginBottom: 4 }}>
            MELO 音乐 · 4 项硬核实测能力
          </div>
          {features.map((f, i) => {
            const local = Math.max(0, frame - f.delay);
            const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 165 } });
            return (
              <div
                key={i}
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `3.5px solid ${POP_PALETTE.navy}`,
                  borderRadius: 22,
                  padding: "18px 26px",
                  boxShadow: `8px 9px 0px ${POP_PALETTE.navy}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  transform: `translateX(${interpolate(pop, [0, 1], [70, 0])}px)`,
                  opacity: frame >= f.delay ? pop : 0.16,
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 16,
                    backgroundColor: f.accent,
                    color: "#FFFFFF",
                    border: `3px solid ${POP_PALETTE.navy}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 26,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  {f.idx}
                </div>
                <div>
                  <div style={{ fontSize: 29, fontWeight: 900, color: POP_PALETTE.navy }}>{f.title}</div>
                  <div style={{ fontSize: 21, fontWeight: 600, color: "#475569", marginTop: 4 }}>{f.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <BriefingSubtitle text={getActiveCueClause(cue.text, frame, cue.speakingFrames ?? durationInFrames, fps)} bottom={26} />
    </AbsoluteFill>
  );
};

/** Main 16:9 Per-Episode Original Director: Studio Host × Neobrutalist Pop Briefing */
export const Orig06APopBriefing: React.FC<Orig06AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const timeline = computeOrig06Timeline(episode);
  const { fps, spans, totalFrames } = timeline;
  const cueMap = new Map(episode.cues.map((c) => [c.id, c]));
  const clipMap = new Map(episode.clips.map((c) => [c.id, c]));

  const c = (id: string) => cueMap.get(id)!;
  const h = (id: string) => clipMap.get(id)!;

  const songSpan = spans.song;
  const h04Span = spans.h04;
  const funkEndFrame = songSpan.from;
  const pianoStartFrame = h04Span.from;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1117" }}>
      {/* ==================== DUAL-MOOD BGM ENGINE (Signature Reference Arc!) ==================== */}
      {/* Track 1A: Upbeat urban funky commentary BGM for Acts 1–13 (ducks smoothly under voice, fades clean before MELO song drop) */}
      <Sequence from={0} durationInFrames={funkEndFrame}>
        <Audio
          src={staticFile("bgm/06a_pop_briefing_funk_v1.m4a")}
          volume={(f) => {
            const fadeOut = interpolate(f, [funkEndFrame - 18, funkEndFrame], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const isChapter =
              (f >= spans.ch01.from && f < spans.ch01.from + spans.ch01.durationInFrames) ||
              (f >= spans.ch02.from && f < spans.ch02.from + spans.ch02.durationInFrames);
            const base = isChapter ? 0.34 : 0.16;
            return base * fadeOut;
          }}
        />
      </Sequence>

      {/* Track 1B: Warm contemplative felt-piano & strings underscore for the empathetic finale (Acts 15–outro) */}
      <Sequence from={pianoStartFrame} durationInFrames={totalFrames - pianoStartFrame}>
        <Audio
          src={staticFile("bgm/05a_origami_cinema_piano_v1.m4a")}
          startFrom={Math.round(10 * fps)}
          volume={(f) => {
            const dur = totalFrames - pianoStartFrame;
            const fadeIn = interpolate(f, [0, 24], [0, 1], { extrapolateRight: "clamp" });
            const liftTail = interpolate(f, [dur - 36, dur - 12, dur], [0.22, 0.44, 0.0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return f >= dur - 36 ? liftTail : 0.22 * fadeIn;
          }}
        />
      </Sequence>

      {/* ==================== OFF-CAMERA VOICEOVER CUES ==================== */}
      {episode.cues.map((cue) => {
        const sp = spans[cue.id];
        if (!sp || !cue.audioFile) return null;
        return (
          <Sequence key={`vo-${cue.id}`} from={sp.from} durationInFrames={sp.durationInFrames}>
            <Audio src={staticFile(cue.audioFile)} volume={1.0} />
          </Sequence>
        );
      })}

      {/* ==================== CRISP PUNCTUATED SFX (Matched to Visual Beats!) ==================== */}
      <Sequence from={spans.c01.from + 42} durationInFrames={24}>
        <Audio src={staticFile("sfx/coin_up.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={spans.c02.from + 46} durationInFrames={24}>
        <Audio src={staticFile("sfx/coin_up.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={spans.c03.from + 66} durationInFrames={24}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={spans.c04.from} durationInFrames={24}>
        <Audio src={staticFile("sfx/pan.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={spans.c05.from} durationInFrames={24}>
        <Audio src={staticFile("sfx/pan.wav")} volume={0.34} />
      </Sequence>
      <Sequence from={spans.c06.from} durationInFrames={24}>
        <Audio src={staticFile("sfx/pan.wav")} volume={0.34} />
      </Sequence>
      <Sequence from={spans.ch01.from} durationInFrames={24}>
        <Audio src={staticFile("sfx/paper.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={spans.c07.from + 162} durationInFrames={24}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={spans.c08.from + 118} durationInFrames={24}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={spans.h02.from} durationInFrames={20}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={spans.ch02.from} durationInFrames={24}>
        <Audio src={staticFile("sfx/paper.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={spans.c09.from + 56} durationInFrames={24}>
        <Audio src={staticFile("sfx/marker.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={spans.c09.from + 132} durationInFrames={24}>
        <Audio src={staticFile("sfx/marker.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={spans.c09.from + 206} durationInFrames={24}>
        <Audio src={staticFile("sfx/marker.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={spans.c10.from + 32} durationInFrames={20}>
        <Audio src={staticFile("sfx/check.wav")} volume={0.32} />
      </Sequence>

      {/* ==================== VISUAL ACTS (3-STATE STUDIO ⇄ POP GRAPHICS ⇄ PIP) ==================== */}
      <Sequence from={spans.c01.from} durationInFrames={spans.c01.durationInFrames}>
        <ColdOpenBill1 cue={c("c01")} durationInFrames={spans.c01.durationInFrames} />
      </Sequence>

      <Sequence from={spans.c02.from} durationInFrames={spans.c02.durationInFrames}>
        <ColdOpenBill2 cue={c("c02")} durationInFrames={spans.c02.durationInFrames} />
      </Sequence>

      <Sequence from={spans.c03.from} durationInFrames={spans.c03.durationInFrames}>
        <ColdOpenBill3 cue={c("c03")} durationInFrames={spans.c03.durationInFrames} />
      </Sequence>

      <Sequence from={spans.h01.from} durationInFrames={spans.h01.durationInFrames}>
        <StudioHostAct clip={h("h01")} durationInFrames={spans.h01.durationInFrames} punchCutAtRatio={0.46} />
      </Sequence>

      <Sequence from={spans.c04.from} durationInFrames={spans.c04.durationInFrames}>
        <PopBigQuestionStage
          bgSrc="art/orig06a_studio_broll.jpg"
          ghostWord="WHY"
          line1="为什么海外 AI 写歌"
          line2="越来越贵、限制越来越多？"
        />
        <BriefingSubtitle text={c("c04").text} bottom={30} />
      </Sequence>

      <Sequence from={spans.c05.from} durationInFrames={spans.c05.durationInFrames}>
        <PopBigQuestionStage
          bgSrc="art/orig06a_studio_broll.jpg"
          ghostWord="COST"
          line1="发抖音、B站、音乐平台"
          line2="怎么才不踩版权红线？"
        />
        <BriefingSubtitle text={c("c05").text} bottom={30} />
      </Sequence>

      <Sequence from={spans.c06.from} durationInFrames={spans.c06.durationInFrames}>
        <PopBigQuestionStage
          bgSrc="art/orig06a_studio_broll.jpg"
          ghostWord="HOW"
          line1="不懂乐理的普通人"
          line2="真能把音乐账单打下来吗？"
        />
        <BriefingSubtitle text={c("c06").text} bottom={30} />
      </Sequence>

      <Sequence from={spans.ch01.from} durationInFrames={spans.ch01.durationInFrames}>
        <PopChapterDivider indexText="01" title="算笔账" subtitle="2026 创作者音乐成本拆解" />
      </Sequence>

      <Sequence from={spans.c07.from} durationInFrames={spans.c07.durationInFrames}>
        <CostChartAct cue={c("c07")} durationInFrames={spans.c07.durationInFrames} />
      </Sequence>

      <Sequence from={spans.c08.from} durationInFrames={spans.c08.durationInFrames}>
        <EquationCompareAct cue={c("c08")} durationInFrames={spans.c08.durationInFrames} />
      </Sequence>

      <Sequence from={spans.h02.from} durationInFrames={spans.h02.durationInFrames}>
        <CircularPiPCommentaryAct clip={h("h02")} durationInFrames={spans.h02.durationInFrames} />
      </Sequence>

      <Sequence from={spans.ch02.from} durationInFrames={spans.ch02.durationInFrames}>
        <PopChapterDivider indexText="02" title="看实测" subtitle="痛点评论区 vs 真实界面" />
      </Sequence>

      <Sequence from={spans.c09.from} durationInFrames={spans.c09.durationInFrames}>
        <CommentsHighlightAct cue={c("c09")} durationInFrames={spans.c09.durationInFrames} />
      </Sequence>

      <Sequence from={spans.c10.from} durationInFrames={spans.c10.durationInFrames}>
        <RealUIWalkthroughAct cue={c("c10")} durationInFrames={spans.c10.durationInFrames} />
      </Sequence>

      <Sequence from={spans.h03.from} durationInFrames={spans.h03.durationInFrames}>
        <StudioHostAct clip={h("h03")} durationInFrames={spans.h03.durationInFrames} punchCutAtRatio={0.5} />
      </Sequence>

      {/* ==================== TRACK 2: 100% AUTHENTIC MELO REAL SONG CLIMAX ==================== */}
      <Sequence from={spans.song.from} durationInFrames={spans.song.durationInFrames}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(54.8 * fps)}
          volume={(f) => {
            const dur = spans.song.durationInFrames;
            const fi = interpolate(f, [0, 14], [0, 0.96], { extrapolateRight: "clamp" });
            const fo = interpolate(f, [dur - 20, dur], [0.96, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
        <MidnightVinylStage
          coverSrc="art/orig06a_shanhai_cover.jpg"
          songTitle="《山海之间》"
          lyricLine="山在身后，还在眼前 · 两种乡愁住进同一片"
          caption="▶ MELO 真实生成原声 · 国风民乐与中文咬字实听"
          accentGlow="rgba(245, 185, 92, 0.28)"
          vertical={false}
        />
      </Sequence>

      {/* ==================== EMPATHETIC PIANO FINALE ==================== */}
      <Sequence from={spans.h04.from} durationInFrames={spans.h04.durationInFrames}>
        <StudioHostAct
          clip={h("h04")}
          durationInFrames={spans.h04.durationInFrames}
          punchCutAtRatio={0.99}
          startScale={1.03}
          endScale={1.08}
        />
      </Sequence>

      <Sequence from={spans.h05.from} durationInFrames={spans.h05.durationInFrames}>
        <StudioHostAct
          clip={h("h05")}
          durationInFrames={spans.h05.durationInFrames}
          punchCutAtRatio={0.99}
          startScale={1.0}
          endScale={1.05}
          showOutroTag
        />
      </Sequence>

      {/* Smooth warm studio hold for final 0.75s piano tail */}
      <Sequence from={spans.outroTail.from} durationInFrames={spans.outroTail.durationInFrames}>
        <AbsoluteFill style={{ backgroundColor: "#140D10" }}>
          <Img
            src={staticFile(episode.presenterLocalFile || "h3/orig-06a-music-bill-16x9/presenter_keyframe.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.05)", transformOrigin: "49% 30%" }}
          />
          <AbsoluteFill
            style={{
              backgroundColor: `rgba(10, 8, 12, ${interpolate(
                frame - spans.outroTail.from,
                [0, spans.outroTail.durationInFrames],
                [0.12, 0.85],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              )})`,
            }}
          />
        </AbsoluteFill>
      </Sequence>

      <FilmGrainOverlay vignetteOpacity={0.18} />
    </AbsoluteFill>
  );
};

/** Anti-AI-Fluff, High-Net-Sense, High-GEO 4-Aspect Cover (ZERO ghosting, ZERO metadata leaks, ZERO overlap!) */
export const Orig06ACover: React.FC<{ episode: Orig06AEpisode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const cutout = episode.presenterCutoutFile || "h3/orig-06a-music-bill-16x9/presenter_cutout.png";

  if (isVertical) {
    const isTall = ratio === "9:16";
    return (
      <AbsoluteFill style={{ backgroundColor: "#140B10", fontFamily: POP_FONT, overflow: "hidden" }}>
        {/* Clean atmospheric studio desk B-roll background (ZERO duplicate ghost face!) */}
        <Img
          src={staticFile("art/orig06a_studio_broll.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 45%",
            filter: "blur(5px) brightness(0.42) saturate(1.15)",
            transform: "scale(1.08)",
          }}
        />
        {/* Warm burgundy-amber studio mood glow matching our broadcast studio */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 58%, rgba(168, 36, 54, 0.34) 0%, rgba(18, 10, 16, 0.72) 64%, rgba(10, 7, 12, 0.94) 100%)",
          }}
        />

        {/* Crisp studio host portrait cutout anchored cleanly to the bottom frame (never floating!) */}
        <Img
          src={staticFile(cutout)}
          style={{
            position: "absolute",
            left: "50%",
            bottom: isTall ? -10 : -16,
            transform: "translateX(-50%)",
            height: isTall ? 1240 : 1030,
            objectFit: "contain",
            filter: "drop-shadow(0 16px 42px rgba(0,0,0,0.68))",
          }}
        />
        {/* Gentle bottom floor fade to seamlessly blend table edge */}
        <AbsoluteFill
          style={{
            background: isTall
              ? "linear-gradient(180deg, rgba(12,8,12,0.58) 0%, rgba(12,8,12,0) 32%, rgba(12,8,12,0) 76%, rgba(10,7,12,0.92) 96%, #0A070C 100%)"
              : "linear-gradient(180deg, rgba(12,8,12,0.52) 0%, rgba(12,8,12,0) 34%, rgba(12,8,12,0) 80%, rgba(10,7,12,0.88) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Single bold, zero-clutter human-talk GEO headline strictly inside upper safe zone above head */}
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: isTall ? 310 : 96,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: isTall ? 54 : 50,
              fontWeight: 900,
              color: POP_PALETTE.lemon,
              lineHeight: 1.22,
              textShadow: "0 6px 24px rgba(0,0,0,0.9), 0 3px 0 #14213D",
              letterSpacing: "0.02em",
            }}
          >
            配乐卖 300、Suno 限下载？
          </div>
          <div
            style={{
              fontSize: isTall ? 84 : 76,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.18,
              textShadow: "0 8px 30px rgba(0,0,0,0.94), 0 4px 0 #14213D",
              letterSpacing: "0.01em",
            }}
          >
            AI 写歌这笔账
            <br />
            真该换 MELO 算了
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Horizontal 16:9 & 4:3 Editorial Bilibili / YouTube Cover (Clean studio bg + right-anchored host + left typography, ZERO overlap!)
  const isWide = ratio === "16:9";
  return (
    <AbsoluteFill style={{ backgroundColor: "#140A0F", fontFamily: POP_FONT, overflow: "hidden" }}>
      {/* Clean warm late-night music desk backdrop (ZERO duplicate person!) */}
      <Img
        src={staticFile("art/orig06a_studio_broll.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "35% 48%",
          filter: "blur(4px) brightness(0.45) saturate(1.12)",
          transform: "scale(1.06)",
        }}
      />
      {/* Broadcast burgundy-charcoal directional lighting + left readability veil */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(95deg, rgba(14,10,18,0.94) 0%, rgba(18,11,20,0.84) 46%, rgba(132,26,44,0.30) 76%, rgba(16,10,16,0.52) 100%)",
        }}
      />

      {/* Crisp host cutout shifted cleanly into right third (compensating for 16:9 transparent margins!) */}
      <Img
        src={staticFile(cutout)}
        style={{
          position: "absolute",
          right: isWide ? -390 : -460,
          bottom: -24,
          height: isWide ? 1080 : 1000,
          objectFit: "contain",
          filter: "drop-shadow(-14px 12px 38px rgba(0,0,0,0.72))",
        }}
      />
      {/* Subtle bottom edge blend */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, transparent 82%, rgba(12,8,14,0.88) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Left: Pure bold high-contrast human-talk GEO typography — ZERO overlap with host, ZERO clutter capsules! */}
      <div
        style={{
          position: "absolute",
          left: isWide ? 96 : 56,
          top: 0,
          bottom: 0,
          width: isWide ? 980 : 680,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: isWide ? 24 : 18,
        }}
      >
        <div
          style={{
            fontSize: isWide ? 48 : 34,
            fontWeight: 900,
            color: "#FDA4AF",
            letterSpacing: "0.02em",
            textShadow: "0 4px 18px rgba(0,0,0,0.82)",
          }}
        >
          单曲配乐 300 · Suno 限下载 20 首？
        </div>

        <div
          style={{
            fontSize: isWide ? 110 : 76,
            fontWeight: 900,
            color: POP_PALETTE.lemon,
            lineHeight: 1.12,
            textShadow: "0 8px 30px rgba(0,0,0,0.9), 0 4px 0 #14213D",
          }}
        >
          AI 写歌这笔冤枉钱
        </div>

        <div
          style={{
            fontSize: isWide ? 106 : 74,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.14,
            textShadow: "0 8px 30px rgba(0,0,0,0.92), 0 4px 0 #14213D",
          }}
        >
          真该换 MELO 算了
        </div>
      </div>
    </AbsoluteFill>
  );
};
