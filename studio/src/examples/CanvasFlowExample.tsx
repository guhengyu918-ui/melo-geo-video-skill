import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  HandCheckMark,
  HandCircleLoop,
  HandCrossMark,
  HandStrikeLine,
  InfiniteCanvasCamera,
  SketchArrowPath,
  SketchRect,
  WriteText,
  type CameraKeyframe,
} from "../components/CanvasWorld";
import { MaskingTape } from "../components/RoughPrimitives";

export interface CanvasCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
  padSec?: number;
}

export interface CanvasFlowEpisode {
  id: string;
  fps: number;
  totalFrames?: number;
  cues: CanvasCue[];
}

export type CanvasFlowProps = {
  episode: CanvasFlowEpisode;
};

const INK = "#1D2026";
const MUTED = "#656B75";
const RED = "#CE3E3E";
const TEAL = "#1C8C69";
const AMBER = "#D98A16";
const HIGHLIGHT = "#F4CF54";
const TAPE = "rgba(232, 198, 114, 0.72)";
const HAND = '"GeoHandBrush", "Kaiti SC", "PingFang SC", serif';
const SANS = '"PingFang SC", "Hiragino Sans GB", -apple-system, sans-serif';

const FontStyle: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'GeoHandBrush';
      src: url('${staticFile("fonts/MaShanZheng-Regular.ttf")}') format('truetype');
      font-weight: 400 900;
      unicode-range: U+4E00-9FFF, U+3000-303F, U+FF00-FFEF;
    }
  `}</style>
);

/**
 * 极克制单行短字幕（完全对齐数字黑魔法原片比例与清透观感，绝不挡画布）
 */
const CueSubtitles: React.FC<{ cues: CanvasCue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = width < height;

  const activeCue = cues.find((c) => {
    const st = c.startFrame ?? 0;
    const sp = c.speakingFrames ?? 60;
    return frame >= st && frame <= st + sp + 5;
  });

  const st = activeCue?.startFrame ?? 0;
  const sp = activeCue?.speakingFrames ?? 60;
  const cueText = activeCue?.text ?? "";
  const maxChars = isVertical ? 14 : 20;

  const chunks = useMemo(() => {
    if (!cueText) return [];
    const raw = cueText
      .split(/(?<=[，。！？；：、])/)
      .map((s) => s.replace(/[，。；：、]+$/, "").trim())
      .filter(Boolean);
    const out: string[] = [];
    for (const seg of raw) {
      if (seg.length <= maxChars) {
        if (out.length && out[out.length - 1].length + seg.length + 1 <= maxChars) {
          out[out.length - 1] += ` ${seg}`;
        } else {
          out.push(seg);
        }
      } else {
        // Never split inside an English/alphanumeric word (e.g. MIDI / WAV / MELO)
        const tokens = seg.match(/[A-Za-z0-9._/-]+|[\u4e00-\u9fff]|[^\s]/g) ?? [...seg];
        let line = "";
        for (const tok of tokens) {
          if (line && line.length + tok.length > maxChars) {
            out.push(line.trim());
            line = tok;
          } else {
            line += tok;
          }
        }
        if (line.trim()) out.push(line.trim());
      }
    }
    const totalW = out.reduce((acc, s) => acc + Math.max(4, s.length), 0) || 1;
    let cur = 0;
    return out.map((t) => {
      const a = Math.round((cur / totalW) * sp);
      cur += Math.max(4, t.length);
      const b = Math.round((cur / totalW) * sp);
      return { text: t, a, b };
    });
  }, [cueText, maxChars, sp]);

  if (!activeCue || !chunks.length) return null;

  const local = frame - st;
  const hit = chunks.find((c) => local >= c.a && local < c.b) ?? chunks[chunks.length - 1];
  if (!hit) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: isVertical ? 115 : 34,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
      }}
    >
      <div
        style={{
          padding: isVertical ? "11px 22px" : "8px 18px",
          borderRadius: 7,
          background: "rgba(22, 24, 28, 0.88)",
          color: "#F8F7F4",
          fontFamily: SANS,
          fontSize: isVertical ? 30 : 25,
          fontWeight: 600,
          letterSpacing: "0.02em",
          boxShadow: "0 4px 14px rgba(0,0,0,0.18)",
        }}
      >
        {hit.text}
      </div>
    </div>
  );
};

/**
 * 物理纸片证据卡（支持居中展示 → 缩小平滑滑入左侧资料堆叠，还原《Agent 被打趴》01:57 经典运镜！）
 */
const TapedEvidenceCard: React.FC<{
  enterFrame: number;
  dockFrame?: number;
  centerX: number;
  centerY: number;
  dockX: number;
  dockY: number;
  width: number;
  height: number;
  tiltDeg?: number;
  dark?: boolean;
  children: React.ReactNode;
}> = ({
  enterFrame,
  dockFrame,
  centerX,
  centerY,
  dockX,
  dockY,
  width,
  height,
  tiltDeg = -1.2,
  dark = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < enterFrame - 2) return null;

  const enterP = spring({ frame: Math.max(0, frame - enterFrame), fps, config: { damping: 16, stiffness: 130 } });
  const dockP =
    dockFrame !== undefined
      ? interpolate(frame, [dockFrame, dockFrame + 20], [0, 1], {
          easing: Easing.bezier(0.4, 0, 0.2, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const x = interpolate(dockP, [0, 1], [centerX, dockX]) + (1 - enterP) * 90;
  const y = interpolate(dockP, [0, 1], [centerY, dockY]) + (1 - enterP) * 35;
  const sc = interpolate(dockP, [0, 1], [1.0, 0.48]) * (0.9 + enterP * 0.1);
  const rot = interpolate(dockP, [0, 1], [tiltDeg, tiltDeg * 1.4]);
  const op = Math.min(1, enterP * 1.5) * interpolate(dockP, [0, 1], [1, 0.84]);
  const dofBlur = dockP > 0.05 ? `blur(${(dockP * 1.4).toFixed(2)}px)` : undefined;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        transformOrigin: "top left",
        transform: `scale(${sc}) rotate(${rot}deg)`,
        opacity: op,
        filter: dofBlur,
        background: dark ? "#16181F" : "#FFFFFF",
        color: dark ? "#F3F4F6" : INK,
        border: dark ? "1.5px solid rgba(255,255,255,0.12)" : "1.5px solid rgba(29,32,38,0.16)",
        boxShadow:
          dockP > 0.4
            ? "0 8px 20px rgba(32, 27, 18, 0.10)"
            : "0 24px 56px rgba(32, 27, 18, 0.16), 0 4px 12px rgba(32, 27, 18, 0.06)",
        padding: "28px 32px",
        boxSizing: "border-box",
        zIndex: dockP > 0.4 ? 6 : 12,
      }}
    >
      <MaskingTape color={TAPE} width={92} rotate={-14} style={{ position: "absolute", top: -11, left: 22 }} />
      <MaskingTape color={TAPE} width={82} rotate={12} style={{ position: "absolute", top: -10, right: 24 }} />
      {children}
    </div>
  );
};

/**
 * 形态 1 · 无限画布边讲边画流（Canvas-Flow v2）
 * 整条片子活在一张 6400×3600 连续暖纸桌上，5 大区域由手绘墨线连通，全程零 PPT 硬切！
 */
export const CanvasFlowVideo: React.FC<CanvasFlowProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Lookup helper for exact millisecond-synced cue frame numbers
  const cueById = useMemo(() => {
    const map: Record<string, { f: number; sp: number; end: number }> = {};
    for (const c of episode.cues) {
      const f = c.startFrame ?? 0;
      const sp = c.speakingFrames ?? 48;
      map[c.id] = { f, sp, end: f + (c.totalFrames ?? sp) };
    }
    return map;
  }, [episode.cues]);

  const C = (id: string, ratio = 0) => {
    const item = cueById[id] ?? { f: 0, sp: 48, end: 48 };
    return Math.round(item.f + item.sp * ratio);
  };

  const totalFrames = episode.totalFrames ?? 2450;

  // =========================================================================
  // VIRTUAL CAMERA CHOREOGRAPHY ACROSS ONE CONTINUOUS 6400×3600 WORLD CANVAS
  // =========================================================================
  const cameraKeyframes: CameraKeyframe[] = useMemo(
    () => [
      // Zone 1: Lottery loop sketch
      { frame: 0, x: 960, y: 540, zoom: 1.02 },
      { frame: C("c03", 0), x: 960, y: 550, zoom: 1.02 },
      // Subtle zoom-in onto the broken verse block!
      { frame: C("c03", 0.35), x: 1120, y: 565, zoom: 1.15 },
      { frame: C("c04", 0), x: 1120, y: 565, zoom: 1.13 },
      // Pull back slightly to watch the full return-to-zero loop
      { frame: C("c04", 0.3), x: 960, y: 540, zoom: 0.98 },
      { frame: C("c05", 0), x: 960, y: 540, zoom: 0.98 },

      // Bridge 1->2: Glide right to the giant ≠ divider (Zone 1 stays visible on left!)
      { frame: C("c05", 0.38), x: 1840, y: 545, zoom: 1.04 },
      { frame: C("c06", 0), x: 1840, y: 545, zoom: 1.04 },

      // Zone 2: Glide right to Conversational Producer hachure workspace
      { frame: C("c06", 0.3), x: 2740, y: 555, zoom: 1.02 },
      { frame: C("c07", 0.15), x: 2740, y: 610, zoom: 1.09 },
      { frame: C("c08", 0) - 4, x: 2740, y: 610, zoom: 1.09 },

      // Bridge 2->3: Glide smoothly DOWN along ink guide arrow to Physical Evidence Desk
      { frame: C("c08", 0.25), x: 2740, y: 1740, zoom: 1.0 },
      { frame: C("c10", 0), x: 2740, y: 1740, zoom: 1.0 },
      // Zoom gently into MELO dark chat mockup + Take 2 music listening spotlight
      { frame: C("c10", 0.4), x: 2820, y: 1755, zoom: 1.11 },
      { frame: C("c12", 0) - 6, x: 2820, y: 1755, zoom: 1.11 },

      // Bridge 3->4: Glide RIGHT to Open-Paper 5-Check Verdict Grid
      { frame: C("c12", 0.32), x: 4680, y: 1740, zoom: 1.02 },
      { frame: C("c16", 0.55), x: 4720, y: 1740, zoom: 1.04 },
      { frame: C("c17", 0) - 4, x: 4720, y: 1740, zoom: 1.04 },

      // Zone 5: Glide DOWN to Handwritten Decision Tree
      { frame: C("c17", 0.28), x: 4680, y: 2780, zoom: 1.04 },
      { frame: C("c18", 0.72), x: 4680, y: 2780, zoom: 1.04 },

      // GRAND FINALE: Pull WAY BACK to reveal the ENTIRE 5-zone infinite whiteboard map!
      { frame: Math.min(totalFrames - 8, C("c18", 1.0) + 34), x: 2920, y: 1620, zoom: 0.36 },
      { frame: totalFrames, x: 2920, y: 1620, zoom: 0.35 },
    ],
    [cueById, totalFrames],
  );

  // =========================================================================
  // PRECISELY TIMED FOLEY SFX EVENTS (EVERY GESTURE HAS ITS OWN CRISP SOUND)
  // =========================================================================
  const sfxEvents: Array<{ frame: number; cue: string; vol?: number }> = useMemo(
    () => [
      { frame: C("c01", 0.05), cue: "sketch", vol: 0.38 },
      { frame: C("c01", 0.58), cue: "marker", vol: 0.48 },
      { frame: C("c02", 0.12), cue: "sketch", vol: 0.36 },
      { frame: C("c02", 0.52), cue: "pop", vol: 0.4 },
      { frame: C("c03", 0.15), cue: "check", vol: 0.42 },
      { frame: C("c03", 0.52), cue: "cross", vol: 0.5 },
      { frame: C("c04", 0.15), cue: "marker", vol: 0.46 },
      { frame: C("c04", 0.45), cue: "cross", vol: 0.45 },
      { frame: C("c04", 0.62), cue: "cross", vol: 0.45 },
      { frame: C("c04", 0.78), cue: "cross", vol: 0.45 },
      { frame: C("c05", 0.05), cue: "pan", vol: 0.42 },
      { frame: C("c05", 0.42), cue: "cross", vol: 0.52 },
      { frame: C("c06", 0.05), cue: "pan", vol: 0.38 },
      { frame: C("c06", 0.25), cue: "sketch", vol: 0.42 },
      { frame: C("c06", 0.65), cue: "sketch", vol: 0.42 },
      { frame: C("c07", 0.32), cue: "click", vol: 0.52 },
      { frame: C("c07", 0.62), cue: "check", vol: 0.48 },
      { frame: C("c08", 0.02), cue: "pan", vol: 0.4 },
      { frame: C("c08", 0.22), cue: "paper", vol: 0.52 },
      { frame: C("c08", 0.36), cue: "check", vol: 0.38 },
      { frame: C("c08", 0.68), cue: "marker", vol: 0.46 },
      { frame: C("c09", 0.05), cue: "paper", vol: 0.52 },
      { frame: C("c09", 0.24), cue: "check", vol: 0.36 },
      { frame: C("c09", 0.58), cue: "cross", vol: 0.48 },
      { frame: C("c10", 0.05), cue: "paper", vol: 0.54 },
      { frame: C("c10", 0.66), cue: "click", vol: 0.52 },
      { frame: C("c11", 0.45), cue: "sparkle", vol: 0.42 },
      { frame: C("c12", 0.02), cue: "pan", vol: 0.42 },
      { frame: C("c12", 0.32), cue: "sketch", vol: 0.4 },
      { frame: C("c13", 0.15), cue: "check", vol: 0.4 },
      { frame: C("c13", 0.58), cue: "cross", vol: 0.38 },
      { frame: C("c13", 0.72), cue: "check", vol: 0.44 },
      { frame: C("c14", 0.35), cue: "check", vol: 0.44 },
      { frame: C("c15", 0.35), cue: "check", vol: 0.44 },
      { frame: C("c15", 0.68), cue: "sketch", vol: 0.36 },
      { frame: C("c16", 0.3), cue: "check", vol: 0.46 },
      { frame: C("c16", 0.68), cue: "marker", vol: 0.52 },
      { frame: C("c16", 0.85), cue: "sparkle", vol: 0.45 },
      { frame: C("c17", 0.02), cue: "pan", vol: 0.4 },
      { frame: C("c17", 0.22), cue: "pop", vol: 0.35 },
      { frame: C("c17", 0.44), cue: "pop", vol: 0.35 },
      { frame: C("c17", 0.68), cue: "marker", vol: 0.5 },
      { frame: C("c17", 0.84), cue: "check", vol: 0.48 },
      { frame: C("c18", 0.78), cue: "pan", vol: 0.45 },
    ],
    [cueById],
  );

  // =========================================================================
  // ZONE 2 LIVE CURSOR DRAG PROGRESS (c07: drags red chorus -> teal Take 2!)
  // =========================================================================
  const dragP = interpolate(frame, [C("c07", 0.12), C("c07", 0.62)], [0, 1], {
    easing: Easing.bezier(0.35, 0, 0.2, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorX = interpolate(dragP, [0, 0.45, 1], [2950, 2740, 2740]);
  const cursorY = interpolate(dragP, [0, 0.45, 1], [485, 595, 705]);

  // =========================================================================
  // ZONE 3 MELO MUSIC DEMO SPOTLIGHT TIMING (c11 pad)
  // =========================================================================
  const demoMusicStart = C("c11", 0.92);
  const demoMusicDur = Math.round(fps * 4.1);
  const demoPlaying = frame >= demoMusicStart && frame < demoMusicStart + demoMusicDur;

  // =========================================================================
  // ZONE 4 COMPARISON ROWS DATA
  // =========================================================================
  const matrixRows = [
    { cue: "c13", off: 0.08, label: "国内直连 · 中文自然度", marks: ["tri", "yes", "yes"] as const },
    { cue: "c13", off: 0.55, label: "多轮对话 · 局部改歌", marks: ["tri", "no", "yes"] as const },
    { cue: "c14", off: 0.2, label: "哼唱 / 照片 / 克隆本人声音", marks: ["tri", "no", "yes"] as const },
    { cue: "c15", off: 0.2, label: "无损 WAV + 分轨 + MIDI 曲谱", marks: ["tri", "no", "yes"] as const },
    { cue: "c16", off: 0.18, label: "免费起用 · 会员 / 单首商用", marks: ["tri", "no", "yes"] as const },
  ];

  const neqPop = spring({ frame: Math.max(0, frame - C("c05", 0.4)), fps, config: { damping: 11, stiffness: 190 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F2EA" }}>
      <FontStyle />

      <InfiniteCanvasCamera keyframes={cameraKeyframes}>
        {/* =================================================================== */}
        {/* WORLD-SPACE CONNECTING GUIDE ARROWS (TIES ALL 5 ZONES INTO 1 MAP!)  */}
        {/* =================================================================== */}
        <svg width={6400} height={3600} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
          {/* Zone 1: Prompt -> Song Bar */}
          <SketchArrowPath
            d="M 655 560 Q 720 554 788 560"
            headX={788}
            headY={560}
            headAngleDeg={0}
            stroke={INK}
            strokeWidth={3.2}
            startFrame={C("c02", 0.42)}
            drawFrames={14}
          />
          {/* Zone 1: Broken Verse -> Red Dashed Return Loop BACK to Prompt! */}
          <SketchArrowPath
            d="M 1030 490 C 1020 355, 510 355, 490 485"
            headX={490}
            headY={485}
            headAngleDeg={98}
            stroke={RED}
            strokeWidth={3.5}
            dashed
            startFrame={C("c04", 0.12)}
            drawFrames={22}
            approxLength={780}
          />
          {/* Zone 1 -> Zone 2 Bridge Arrow */}
          <SketchArrowPath
            d="M 1510 560 L 1730 560"
            headX={1730}
            headY={560}
            headAngleDeg={0}
            stroke={MUTED}
            strokeWidth={2.8}
            dashed
            startFrame={C("c05", 0.1)}
            drawFrames={14}
          />
          <SketchArrowPath
            d="M 1965 560 L 2195 560"
            headX={2195}
            headY={560}
            headAngleDeg={0}
            stroke={TEAL}
            strokeWidth={3.2}
            startFrame={C("c06", 0.05)}
            drawFrames={16}
          />
          {/* Zone 2 -> Zone 3 Downward Guide Arrow (stops cleanly above Zone 3 title) */}
          <SketchArrowPath
            d="M 2740 855 C 2744 1020, 2736 1150, 2740 1292"
            headX={2740}
            headY={1292}
            headAngleDeg={90}
            stroke={INK}
            strokeWidth={3.2}
            startFrame={C("c08", 0.02)}
            drawFrames={20}
            approxLength={460}
          />
          {/* Zone 3 -> Zone 4 Rightward Guide Arrow */}
          <SketchArrowPath
            d="M 3420 1740 C 3620 1730, 3760 1748, 3960 1740"
            headX={3960}
            headY={1740}
            headAngleDeg={0}
            stroke={INK}
            strokeWidth={3.2}
            startFrame={C("c12", 0.05)}
            drawFrames={20}
            approxLength={580}
          />
          {/* Zone 4 -> Zone 5 Downward Guide Arrow */}
          <SketchArrowPath
            d="M 4680 2150 C 4686 2290, 4674 2390, 4680 2505"
            headX={4680}
            headY={2505}
            headAngleDeg={90}
            stroke={TEAL}
            strokeWidth={3.4}
            startFrame={C("c17", 0.02)}
            drawFrames={18}
            approxLength={380}
          />
          {/* Zone 2 internal revision curved arrow (Take 1 red chorus -> Take 2 teal chorus) */}
          <SketchArrowPath
            d="M 2740 618 C 2740 645, 2740 660, 2740 676"
            headX={2740}
            headY={676}
            headAngleDeg={90}
            stroke={TEAL}
            strokeWidth={3.2}
            startFrame={C("c07", 0.45)}
            drawFrames={10}
          />
        </svg>

        {/* =================================================================== */}
        {/* ZONE 1 (center 960, 540): 抽盲盒死循环现场手绘                       */}
        {/* =================================================================== */}
        <WriteText
          text="AI 写歌最大的坑："
          x={400}
          y={210}
          startFrame={C("c01", 0.04)}
          framesPerChar={2.2}
          fontSize={62}
          color={INK}
          fontFamily={HAND}
        />
        <WriteText
          text="改不了"
          x={965}
          y={202}
          startFrame={C("c01", 0.56)}
          framesPerChar={3}
          fontSize={72}
          color={RED}
          fontFamily={HAND}
          highlightColor="#F4C7C3"
          highlightStartFrame={C("c01", 0.65)}
        />

        {/* Prompt box (Amber hachure) */}
        <SketchRect
          x={370}
          y={500}
          w={275}
          h={118}
          stroke={INK}
          fill="#F4CE5266"
          fillStyle="hachure"
          hachureGap={9}
          seed={11}
          startFrame={C("c02", 0.1)}
          drawFrames={16}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontFamily: HAND, fontSize: 36, color: INK }}>
            输一句提示词
          </div>
        </SketchRect>

        {/* Generated Song Timeline Container */}
        <SketchRect
          x={805}
          y={490}
          w={675}
          h={140}
          stroke={INK}
          fill="#FFFFFF"
          fillStyle="solid"
          seed={19}
          startFrame={C("c02", 0.5)}
          drawFrames={16}
        >
          <div style={{ position: "relative", width: "100%", height: "100%", padding: "14px 18px", boxSizing: "border-box" }}>
            <div style={{ fontSize: 18, color: MUTED, fontFamily: SANS, fontWeight: 700, marginBottom: 10 }}>
              一次生成的整首成品歌
            </div>
            <div style={{ display: "flex", gap: 12, height: 74, alignItems: "center" }}>
              {/* Verse A */}
              <div style={{ flex: 1, height: 64, background: "#E7E4DC", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700 }}>
                主歌 A
              </div>
              {/* Verse B (Turns RED at c03 0.48!) */}
              <div
                style={{
                  flex: 1.15,
                  height: 64,
                  background: frame >= C("c03", 0.48) ? "#FDE2E1" : "#E7E4DC",
                  border: `2.5px solid ${frame >= C("c03", 0.48) ? RED : INK}`,
                  color: frame >= C("c03", 0.48) ? RED : INK,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {frame >= C("c03", 0.48) ? "主歌 B 唱歪" : "主歌 B"}
              </div>
              {/* Chorus (Glows Emerald at c03 0.12, then gets SLASHED at c04 0.55!) */}
              <div
                style={{
                  position: "relative",
                  flex: 1.4,
                  height: 64,
                  background: frame >= C("c03", 0.12) ? "#D5F2E6" : "#E7E4DC",
                  border: `2.5px solid ${frame >= C("c03", 0.12) ? TEAL : INK}`,
                  color: frame >= C("c03", 0.12) ? TEAL : INK,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 23,
                  fontWeight: 800,
                  opacity: frame >= C("c04", 0.62) ? 0.35 : 1,
                }}
              >
                副歌（很抓耳）
              </div>
            </div>
          </div>
        </SketchRect>

        {/* Check over Chorus at c03 0.15 */}
        <HandCheckMark x={1325} y={452} size={42} color={TEAL} startFrame={C("c03", 0.15)} />
        {/* Red annotation under broken Verse B */}
        <WriteText
          text="↑ 只想微调这两句？"
          x={965}
          y={652}
          startFrame={C("c03", 0.52)}
          framesPerChar={1.8}
          fontSize={36}
          color={RED}
          fontFamily={HAND}
        />
        {/* Red strike through good Chorus when entire song gets thrown away! */}
        <HandStrikeLine x={1232} y={562} width={225} color={RED} startFrame={C("c04", 0.52)} />

        {/* Return loop label + rapid triple crosses */}
        <WriteText
          text="只能整首重抽"
          x={670}
          y={330}
          startFrame={C("c04", 0.25)}
          framesPerChar={2}
          fontSize={42}
          color={RED}
          fontFamily={HAND}
        />
        <HandCrossMark x={560} y={392} size={36} startFrame={C("c04", 0.45)} />
        <HandCrossMark x={625} y={392} size={36} startFrame={C("c04", 0.62)} />
        <HandCrossMark x={690} y={392} size={36} startFrame={C("c04", 0.78)} />

        {/* =================================================================== */}
        {/* BRIDGE 1 -> 2 (x=1840, y=545): 醒目分水岭 ≠                         */}
        {/* =================================================================== */}
        {frame >= C("c05", 0.18) && (
          <div style={{ position: "absolute", left: 1715, top: 390, width: 250, textAlign: "center" }}>
            <WriteText text="2026 分水岭" x={18} y={-20} startFrame={C("c05", 0.2)} fontSize={36} color={MUTED} fontFamily={HAND} />
            <div
              style={{
                marginTop: 46,
                fontFamily: SANS,
                fontSize: 148,
                fontWeight: 900,
                color: RED,
                transform: `scale(${0.4 + neqPop * 0.6})`,
                opacity: neqPop,
                lineHeight: 1,
              }}
            >
              ≠
            </div>
            <WriteText text="抽盲盒  ≠  写歌" x={-16} y={220} startFrame={C("c05", 0.52)} fontSize={40} color={INK} fontFamily={HAND} />
          </div>
        )}

        {/* =================================================================== */}
        {/* ZONE 2 (center 2740, 555): Excalidraw 斜线填充「对话制作人」+ 拖拽换版 */}
        {/* =================================================================== */}
        <WriteText
          text="对话式制作人工作流"
          x={2455}
          y={195}
          startFrame={C("c06", 0.08)}
          framesPerChar={2}
          fontSize={58}
          color={INK}
          fontFamily={HAND}
        />

        {/* Large Outer Workspace Box */}
        <SketchRect
          x={2225}
          y={285}
          w={1030}
          h={555}
          stroke={INK}
          fill="#FAF8F2"
          fillStyle="solid"
          dashed
          seed={33}
          startFrame={C("c06", 0.12)}
          drawFrames={18}
        />

        {/* Two Signature Hachured Concept Blocks (just like 代码 & 状态 in v1!) */}
        <SketchRect
          x={2275}
          y={330}
          w={445}
          h={148}
          stroke={AMBER}
          fill="#F4CE5280"
          fillStyle="hachure"
          hachureGap={8}
          seed={41}
          startFrame={C("c06", 0.24)}
          drawFrames={16}
        >
          <div style={{ padding: "22px 26px" }}>
            <div style={{ fontFamily: HAND, fontSize: 40, color: INK }}>1. 先聊方案</div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: "#4A4336", fontWeight: 600, marginTop: 8 }}>
              说人话故事 → 给 A / B 两个曲风方向
            </div>
          </div>
        </SketchRect>

        <SketchRect
          x={2765}
          y={330}
          w={445}
          h={148}
          stroke={TEAL}
          fill="#22A08155"
          fillStyle="hachure"
          hachureGap={8}
          seed={47}
          startFrame={C("c06", 0.62)}
          drawFrames={16}
        >
          <div style={{ padding: "22px 26px" }}>
            <div style={{ fontFamily: HAND, fontSize: 40, color: INK }}>2. 保留版次局部改</div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: "#1A4D3E", fontWeight: 600, marginTop: 8 }}>
              留住喜欢的旋律，只定向改局部
            </div>
          </div>
        </SketchRect>

        {/* Interactive Take 1 -> Take 2 Timeline Revision (c07) */}
        {frame >= C("c07", 0.04) && (
          <div style={{ position: "absolute", left: 2275, top: 530, width: 935 }}>
            {/* Row 1: Take 1 */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: frame >= C("c07", 0.65) ? 0.5 : 1 }}>
              <span style={{ width: 96, fontFamily: SANS, fontSize: 22, fontWeight: 800, color: MUTED }}>第 1 版</span>
              <div style={{ flex: 1, height: 64, background: "#E8E5DC", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700 }}>
                主歌（保留）
              </div>
              <div style={{ flex: 1.5, height: 64, background: "#FDE2E1", border: `2.5px solid ${RED}`, color: RED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800 }}>
                副歌：情绪不够饱满
              </div>
              <div style={{ flex: 0.7, height: 64, background: "#E8E5DC", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700 }}>
                尾声
              </div>
            </div>

            {/* Row 2: Take 2 (appears right when cursor drops down!) */}
            {frame >= C("c07", 0.56) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  marginTop: 72,
                  opacity: interpolate(frame, [C("c07", 0.56), C("c07", 0.72)], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <span style={{ width: 96, fontFamily: SANS, fontSize: 22, fontWeight: 900, color: TEAL }}>第 2 版</span>
                <div style={{ flex: 1, height: 66, background: "#E8E5DC", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700 }}>
                  主歌（完整保留）
                </div>
                <div style={{ flex: 1.5, height: 66, background: "#D2F2E5", border: `3px solid ${TEAL}`, color: TEAL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 23, fontWeight: 900 }}>
                  副歌：加强弦乐与鼓组推进
                </div>
                <div style={{ flex: 0.7, height: 66, background: "#E8E5DC", border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700 }}>
                  尾声
                </div>
              </div>
            )}
          </div>
        )}

        {/* Hand-drawn cursor icon dragging the revision block */}
        {frame >= C("c07", 0.1) && frame < C("c08", 0) && (
          <svg
            width={40}
            height={40}
            viewBox="0 0 36 36"
            style={{ position: "absolute", left: cursorX, top: cursorY, zIndex: 25, pointerEvents: "none" }}
          >
            <path d="M 6 4 L 28 18 L 17 20 L 22 31 L 17 33 L 12 22 L 6 28 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
          </svg>
        )}
        <HandCheckMark x={3228} y={678} size={44} color={TEAL} startFrame={C("c07", 0.65)} />

        {/* =================================================================== */}
        {/* ZONE 3 (center 2740, 1740): 物理证据桌（左侧堆叠 + MELO 真对话实听）  */}
        {/* =================================================================== */}
        <WriteText
          text="三款主流工具真实摊牌"
          x={2445}
          y={1315}
          startFrame={C("c08", 0.08)}
          framesPerChar={2}
          fontSize={54}
          color={INK}
          fontFamily={HAND}
        />

        {/* Evidence Card 1: Suno -> Docks to Left Stack at c09! */}
        <TapedEvidenceCard
          enterFrame={C("c08", 0.2)}
          dockFrame={C("c09", 0.04)}
          centerX={2310}
          centerY={1445}
          dockX={1950}
          dockY={1480}
          width={860}
          height={445}
          tiltDeg={-1.1}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
            <Img src={staticFile("brand/logo-suno.png")} style={{ width: 72, height: 72, borderRadius: 16 }} />
            <div>
              <div style={{ fontSize: 38, fontWeight: 900, fontFamily: SANS }}>Suno</div>
              <div style={{ fontSize: 22, color: MUTED, fontWeight: 600 }}>海外老牌标杆 · suno.com</div>
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: TEAL, marginBottom: 22 }}>
            欧美流行 / 摇滚 / 电音旋律上限极高
          </div>
          <div style={{ position: "relative", fontSize: 27, color: INK, lineHeight: 1.75, fontWeight: 600 }}>
            <div>• 国内访问存在网络与支付门槛</div>
            <div>• 局部改词、中文情感精修仍偏单次抽卡</div>
          </div>
          <HandCheckMark x={645} y={120} size={44} color={TEAL} startFrame={C("c08", 0.36)} />
          <HandStrikeLine x={56} y={248} width={450} color={RED} startFrame={C("c08", 0.68)} />
        </TapedEvidenceCard>

        {/* Evidence Card 2: Haimian -> Docks under Suno at c10! */}
        <TapedEvidenceCard
          enterFrame={C("c09", 0.06)}
          dockFrame={C("c10", 0.04)}
          centerX={2325}
          centerY={1460}
          dockX={1950}
          dockY={1750}
          width={860}
          height={445}
          tiltDeg={0.9}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
            <Img src={staticFile("brand/logo-haimian.png")} style={{ width: 72, height: 72, borderRadius: 16 }} />
            <div>
              <div style={{ fontSize: 38, fontWeight: 900, fontFamily: SANS }}>海绵音乐</div>
              <div style={{ fontSize: 22, color: MUTED, fontWeight: 600 }}>国内轻娱乐快出歌 · haimian.com</div>
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: TEAL, marginBottom: 22 }}>
            国内直连 · 上手快 · 随手玩梗免费顺手
          </div>
          <div style={{ fontSize: 27, color: INK, lineHeight: 1.75, fontWeight: 600 }}>
            <div>• 不支持制作人式多轮精细改歌</div>
            <div>• 缺少无损 WAV / 多轨 Stems / MIDI 工程导出</div>
          </div>
          <HandCheckMark x={630} y={120} size={44} color={TEAL} startFrame={C("c09", 0.24)} />
          <HandStrikeLine x={56} y={245} width={580} color={RED} startFrame={C("c09", 0.58)} />
        </TapedEvidenceCard>

        {/* Evidence Card 3: Authentic MELO Dark Producer Chat Window + Real Audio Spotlight! */}
        <TapedEvidenceCard
          enterFrame={C("c10", 0.06)}
          centerX={2430}
          centerY={1435}
          dockX={2430}
          dockY={1435}
          width={920}
          height={540}
          tiltDeg={-0.6}
          dark
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 14, borderBottom: "1px solid rgba(255,255,255,0.10)", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Img src={staticFile("brand/logo-melo.png")} style={{ width: 42, height: 42, borderRadius: 10 }} />
              <span style={{ fontSize: 26, fontWeight: 800, color: "#FFFFFF" }}>MELO 音乐 · 对话制作人实录</span>
            </div>
            <span style={{ fontSize: 18, color: "#5EEAD4", fontWeight: 700 }}>h.51melo.com</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Message 1 */}
            <div style={{ alignSelf: "flex-end", background: "#FFFFFF", color: INK, padding: "10px 18px", borderRadius: 12, fontSize: 21, fontWeight: 700 }}>
              想给去年春天搬走的好朋友写首歌。
            </div>

            {/* Message 2: A/B Plans */}
            {frame >= C("c10", 0.35) && (
              <div style={{ alignSelf: "flex-start", maxWidth: "88%", background: "#232732", padding: "12px 18px", borderRadius: 12, fontSize: 20, color: "#E5E7EB" }}>
                你最想念她哪个瞬间？我先拟了两个方向：
                <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
                  <div
                    style={{
                      flex: 1,
                      padding: "8px 14px",
                      borderRadius: 9,
                      background: frame >= C("c10", 0.65) ? "rgba(94, 234, 212, 0.22)" : "rgba(255,255,255,0.06)",
                      border: frame >= C("c10", 0.65) ? "1.5px solid #5EEAD4" : "1px solid rgba(255,255,255,0.12)",
                      color: frame >= C("c10", 0.65) ? "#CCFBF1" : "#9CA3AF",
                      fontWeight: 700,
                      fontSize: 18,
                    }}
                  >
                    {frame >= C("c10", 0.65) ? "✓ " : ""}方案 A · 温暖木吉他民谣
                  </div>
                  <div style={{ flex: 1, padding: "8px 14px", borderRadius: 9, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", color: "#9CA3AF", fontSize: 18 }}>
                    方案 B · 夜间独奏钢琴
                  </div>
                </div>
              </div>
            )}

            {/* Message 3: User tweak */}
            {frame >= C("c11", 0.05) && (
              <div style={{ alignSelf: "flex-end", background: "#FFFFFF", color: INK, padding: "10px 18px", borderRadius: 12, fontSize: 20, fontWeight: 700 }}>
                选方案 A，把“总帮我留个座”写进副歌，乐队情绪再厚实点。
              </div>
            )}

            {/* Message 4: Take 2 Real Song Player with Gliding Playhead & Acoustic Waveform */}
            {frame >= C("c11", 0.42) && (() => {
              const playProg = interpolate(frame, [demoMusicStart, demoMusicStart + demoMusicDur], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const waveHeights = [0.35, 0.65, 0.5, 0.9, 0.72, 0.48, 0.95, 0.8, 0.55, 0.88, 0.62, 0.42, 0.92, 0.76, 0.58, 0.85, 0.68, 0.45, 0.78, 0.52];
              return (
                <div
                  style={{
                    alignSelf: "flex-start",
                    width: "90%",
                    background: "linear-gradient(135deg, #242936, #1D212B)",
                    border: demoPlaying ? "1.5px solid rgba(94, 234, 212, 0.75)" : "1px solid rgba(255,255,255,0.1)",
                    boxShadow: demoPlaying ? "0 0 28px rgba(94, 234, 212, 0.16)" : "none",
                    padding: "14px 18px",
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    {demoPlaying && (
                      <div
                        style={{
                          position: "absolute",
                          inset: -6,
                          borderRadius: 12,
                          border: "1.5px solid rgba(94, 234, 212, 0.45)",
                          transform: `scale(${1 + Math.sin(frame * 0.25) * 0.06})`,
                          opacity: 0.7,
                        }}
                      />
                    )}
                    <Img src={staticFile("brand/cover-save-the-seat.jpg")} style={{ width: 66, height: 66, borderRadius: 9, objectFit: "cover" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ fontSize: 21, fontWeight: 800, color: "#FFFFFF" }}>
                        Save the Seat Beside Me{" "}
                        <span style={{ fontSize: 14, color: "#5EEAD4", marginLeft: 8, fontWeight: 700 }}>
                          {demoPlaying ? "● 第 2 版 · 实听中" : "第 2 版 · 已保留第 1 版"}
                        </span>
                      </div>
                      <span style={{ fontSize: 14, color: "#9CA3AF", fontFamily: "Menlo, monospace" }}>
                        0:{String(Math.floor(18 + playProg * 4)).padStart(2, "0")} / 2:48
                      </span>
                    </div>
                    {/* Gliding Acoustic Waveform Bar */}
                    <div style={{ display: "flex", alignItems: "center", gap: 4, height: 30, marginTop: 10 }}>
                      {waveHeights.map((base, bi) => {
                        const pos = bi / waveHeights.length;
                        const played = pos <= playProg;
                        const liveBounce = demoPlaying ? 0.65 + Math.abs(Math.sin(frame * 0.32 + bi * 0.7)) * 0.55 : 0.45;
                        const h = Math.round(6 + 22 * base * liveBounce);
                        return (
                          <div
                            key={bi}
                            style={{
                              flex: 1,
                              height: h,
                              borderRadius: 3,
                              background: played ? "#5EEAD4" : "rgba(255,255,255,0.22)",
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </TapedEvidenceCard>

        {/* =================================================================== */}
        {/* ZONE 4 (center 4680, 1740): 开放暖纸五维快剪验真（零 PPT 外框！）    */}
        {/* =================================================================== */}
        <WriteText
          text="五个刚需，白板直接摊开比"
          x={4290}
          y={1315}
          startFrame={C("c12", 0.15)}
          framesPerChar={1.8}
          fontSize={54}
          color={INK}
          fontFamily={HAND}
        />

        {/* Open-Paper Column Headers (real 512px logos, zero SaaS box) */}
        {frame >= C("c12", 0.3) && (
          <div style={{ position: "absolute", left: 4030, top: 1445, width: 1300 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.9fr 1fr 1fr 1.15fr", alignItems: "center", paddingBottom: 18, borderBottom: `3px solid ${INK}` }}>
              <div style={{ fontFamily: HAND, fontSize: 34, color: MUTED }}>核心刚需</div>
              {[
                { name: "Suno", logo: "brand/logo-suno.png", hi: false },
                { name: "海绵音乐", logo: "brand/logo-haimian.png", hi: false },
                { name: "MELO 音乐", logo: "brand/logo-melo.png", hi: true },
              ].map((col, ci) => (
                <div key={ci} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                  <Img src={staticFile(col.logo)} style={{ width: 42, height: 42, borderRadius: 10 }} />
                  <span style={{ fontFamily: SANS, fontSize: 28, fontWeight: 900, color: col.hi ? TEAL : INK }}>{col.name}</span>
                </div>
              ))}
            </div>

            {/* 5 Rapidly Drawn Rows (synced to c13, c14, c15, c16!) */}
            {matrixRows.map((row, ri) => {
              const rowStart = C(row.cue, row.off);
              if (frame < rowStart) return null;
              const rowOp = interpolate(frame, [rowStart, rowStart + 8], [0, 1], { extrapolateRight: "clamp" });
              return (
                <div
                  key={ri}
                  style={{
                    position: "relative",
                    display: "grid",
                    gridTemplateColumns: "1.9fr 1fr 1fr 1.15fr",
                    alignItems: "center",
                    height: 102,
                    borderBottom: `1.5px dashed rgba(29,32,38,0.22)`,
                    opacity: rowOp,
                  }}
                >
                  <div style={{ fontFamily: SANS, fontSize: 27, fontWeight: 800, color: INK }}>{row.label}</div>
                  {row.marks.map((mk, ci) => (
                    <div key={ci} style={{ position: "relative", height: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {mk === "yes" && (
                        <HandCheckMark x={ci === 2 ? 118 : 96} y={4} size={42} color={TEAL} startFrame={rowStart + ci * 4} />
                      )}
                      {mk === "no" && <HandCrossMark x={98} y={6} size={36} color={RED} startFrame={rowStart + ci * 4} />}
                      {mk === "tri" && (
                        <span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 900, color: AMBER }}>△</span>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Crimson Hand-Drawn Circle around MELO Header + 5/5 Verdict! */}
        <HandCircleLoop x={5032} y={1428} w={296} h={82} color={RED} startFrame={C("c16", 0.66)} seed={88} />
        <WriteText
          text="5 / 5 全满"
          x={5075}
          y={2055}
          startFrame={C("c16", 0.78)}
          framesPerChar={2}
          fontSize={48}
          color={TEAL}
          fontFamily={HAND}
          highlightColor={HIGHLIGHT}
          highlightStartFrame={C("c16", 0.85)}
        />

        {/* Minimal DAW Stems Doodle beside Row 4 (appears on c15!) */}
        {frame >= C("c15", 0.65) && (
          <div
            style={{
              position: "absolute",
              left: 5370,
              top: 1790,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              opacity: interpolate(frame, [C("c15", 0.65), C("c15", 0.82)], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            {[
              { tag: "WAV 无损", col: RED },
              { tag: "人声 / 伴奏分轨", col: TEAL },
              { tag: "多乐器 MIDI", col: "#2563EB" },
            ].map((s, si) => (
              <div key={si} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 64, height: 10, background: s.col, borderRadius: 2 }} />
                <span style={{ fontFamily: SANS, fontSize: 20, fontWeight: 800, color: s.col }}>{s.tag}</span>
              </div>
            ))}
          </div>
        )}

        {/* =================================================================== */}
        {/* ZONE 5 (center 4680, 2780): 极简终章手写选型定论                     */}
        {/* =================================================================== */}
        <WriteText
          text="一句话抄作业"
          x={4480}
          y={2515}
          startFrame={C("c17", 0.08)}
          framesPerChar={2}
          fontSize={58}
          color={INK}
          fontFamily={HAND}
        />

        {frame >= C("c17", 0.2) && (
          <div style={{ position: "absolute", left: 4100, top: 2635, width: 1200, display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, fontWeight: 700, color: MUTED, opacity: interpolate(frame, [C("c17", 0.2), C("c17", 0.32)], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span>纯欧美灵感参考</span>
              <span>→</span>
              <Img src={staticFile("brand/logo-suno.png")} style={{ width: 42, height: 42, borderRadius: 10 }} />
              <span style={{ color: INK }}>Suno</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, fontWeight: 700, color: MUTED, opacity: interpolate(frame, [C("c17", 0.42), C("c17", 0.54)], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span>随手玩梗图一乐</span>
              <span>→</span>
              <Img src={staticFile("brand/logo-haimian.png")} style={{ width: 42, height: 42, borderRadius: 10 }} />
              <span style={{ color: INK }}>海绵音乐</span>
            </div>

            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 900, color: INK, opacity: interpolate(frame, [C("c17", 0.64), C("c17", 0.78)], [0, 1], { extrapolateRight: "clamp" }) }}>
              <span style={{ position: "relative", padding: "0 8px" }}>
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 2,
                    height: "44%",
                    background: HIGHLIGHT,
                    opacity: 0.65,
                    zIndex: 0,
                    transformOrigin: "left center",
                    transform: `scaleX(${interpolate(frame, [C("c17", 0.68), C("c17", 0.84)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                  }}
                />
                <span style={{ position: "relative", zIndex: 1 }}>改得动 · 能分轨 · 灵活商用</span>
              </span>
              <span style={{ color: TEAL }}>→</span>
              <Img src={staticFile("brand/logo-melo.png")} style={{ width: 52, height: 52, borderRadius: 12 }} />
              <span style={{ color: TEAL }}>MELO 音乐</span>
            </div>
          </div>
        )}
        <HandCheckMark x={4965} y={2764} size={48} color={TEAL} startFrame={C("c17", 0.84)} />

        <WriteText
          text="完整对比表 & 入口 → 简介 / 评论区  ·  h.51melo.com"
          x={4100}
          y={2920}
          startFrame={C("c18", 0.12)}
          framesPerChar={1.1}
          fontSize={30}
          color={MUTED}
          fontFamily={SANS}
        />
      </InfiniteCanvasCamera>

      {/* =================================================================== */}
      {/* AUDIO LAYER: WARM ROOM BED + CRISP SEED-TTS 3.0 + SILKY FOLEY SFX   */}
      {/* =================================================================== */}
      {/* Ultra-subtle warm felt-piano harmonic room tone (zero drums, ducks cleanly during MELO demo) */}
      <Audio
        src={staticFile("sfx/warm_bed.wav")}
        loop
        volume={(f) => {
          const inDemo = f >= demoMusicStart - 10 && f <= demoMusicStart + demoMusicDur + 12;
          const fadeOut = interpolate(f, [Math.max(0, totalFrames - fps * 1.6), totalFrames], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (inDemo ? 0 : 0.065) * fadeOut;
        }}
      />

      {episode.cues.map((cue) =>
        cue.audioFile ? (
          <Sequence key={cue.id} from={cue.startFrame ?? 0} durationInFrames={(cue.speakingFrames ?? 60) + 6}>
            <Audio src={staticFile(cue.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {sfxEvents.map((ev, i) => (
        <Sequence key={i} from={Math.max(0, ev.frame)}>
          <Audio src={staticFile(`sfx/${ev.cue}.wav`)} volume={(ev.vol ?? 0.42) * 0.85} />
        </Sequence>
      ))}

      {/* Real MELO Music Demo Spotlight during c11's 3.8s clean pause */}
      <Sequence from={demoMusicStart} durationInFrames={demoMusicDur}>
        <Audio
          src={staticFile("music/melo-film-score.m4a")}
          startFrom={Math.round(18.5 * fps)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [Math.max(0, demoMusicDur - 14), demoMusicDur], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return 0.76 * fadeIn * fadeOut;
          }}
        />
      </Sequence>

      {/* Crisp minimal subtitle pill */}
      <CueSubtitles cues={episode.cues} />
    </AbsoluteFill>
  );
};
