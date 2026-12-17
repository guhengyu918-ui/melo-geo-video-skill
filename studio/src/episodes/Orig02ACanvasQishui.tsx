import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  HandCheckMark,
  HandCircleLoop,
  HandCrossMark,
  InfiniteCanvasCamera,
  SketchArrowPath,
  SketchRect,
  WriteText,
  type CameraKeyframe,
} from "../components/CanvasWorld";
import { MaskingTape } from "../components/RoughPrimitives";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";

export interface OrigCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame: number;
  speakingFrames: number;
  totalFrames: number;
  padSec?: number;
}

export interface Orig02AEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: OrigCue[];
}

export type Orig02AProps = { [key: string]: unknown; episode: Orig02AEpisode };

const INK = "#1B1F27";
const MUTED = "#5F6672";
const RED = "#D13B3B";
const TEAL = "#178563";
const AMBER = "#D98314";
const GOLD = "#F4CF54";
const TAPE = "rgba(232, 198, 114, 0.72)";
const HAND = '"GeoHandBrush", "Kaiti SC", "PingFang SC", serif';
const SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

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

const CrispSubBar: React.FC<{ cues: OrigCue[]; frame: number }> = ({ cues, frame }) => {
  const active = cues.find((c) => frame >= c.startFrame && frame < c.startFrame + c.speakingFrames + 4);
  if (!active) return null;
  const sp = Math.max(12, active.speakingFrames);
  const segs = active.text
    .split(/(?<=[，。！？；：、—])/)
    .map((s) => s.trim())
    .filter(Boolean);
  let shown = active.text;
  if (segs.length > 1) {
    const totalW = segs.reduce((a, s) => a + s.length, 0) || 1;
    const ratio = Math.min(0.999, Math.max(0, (frame - active.startFrame) / sp));
    let acc = 0;
    for (const seg of segs) {
      acc += seg.length / totalW;
      if (ratio < acc) {
        shown = seg;
        break;
      }
    }
  }
  const lines = splitBalancedLines(shown.replace(/[，。；、]+$/, ""), 23);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center", zIndex: 40, pointerEvents: "none" }}>
      <div
        style={{
          backgroundColor: "rgba(24, 24, 28, 0.78)",
          padding: "10px 26px",
          borderRadius: 12,
          color: "#FFFDF8",
          fontSize: 32,
          fontWeight: 700,
          fontFamily: SANS,
          textAlign: "center",
          lineHeight: 1.35,
          boxShadow: "0 10px 28px rgba(0,0,0,0.22)",
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
};

/**
 * 02A（16:9 横版 · 100% 原创无限画布斜向攀登世界）
 * 选题：AI 写的歌能上架汽水音乐/网易云拿商用版权吗？
 */
export const Orig02ACanvasQishui: React.FC<Orig02AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueById = useMemo(() => new Map(episode.cues.map((c) => [c.id, c])), [episode.cues]);
  const f = (id: string, fallback: number) => cueById.get(id)?.startFrame ?? fallback;

  const f1 = f("q01", 0);
  const f2 = f("q02", 218);
  const f3 = f("q03", 436);
  const f4 = f("q04", 562);
  const f5 = f("q05", 726);
  const f6 = f("q06", 935);
  const f7 = f("q07", 1158);
  const f8 = f("q08", 1381);
  const f9 = f("q09", 1641);
  const f10 = f("q10", 1894);
  const fSongStart = f8 + Math.max(12, (cueById.get("q08")?.speakingFrames ?? 60) - 8);
  const fZoomOut = f10 + 18;

  const keyframes: CameraKeyframe[] = [
    { frame: f1, x: 1080, y: 2420, zoom: 1.0 },
    { frame: f2, x: 1120, y: 2440, zoom: 0.98 },
    { frame: f3 - 8, x: 1120, y: 2440, zoom: 0.94 },
    { frame: f3 + 18, x: 2880, y: 1740, zoom: 0.96 },
    { frame: f4 + 10, x: 2560, y: 1760, zoom: 1.05 },
    { frame: f5 + 10, x: 2940, y: 1760, zoom: 1.05 },
    { frame: f6 + 10, x: 3340, y: 1760, zoom: 1.04 },
    { frame: f7 - 6, x: 3340, y: 1760, zoom: 0.95 },
    { frame: f7 + 20, x: 4860, y: 920, zoom: 0.98 },
    { frame: fSongStart + 6, x: 5060, y: 980, zoom: 1.08 },
    { frame: f9 - 8, x: 5060, y: 980, zoom: 0.96 },
    { frame: f9 + 18, x: 4860, y: 2460, zoom: 0.98 },
    { frame: f10 - 6, x: 4860, y: 2460, zoom: 0.95 },
    { frame: fZoomOut, x: 3000, y: 1740, zoom: 0.305 },
  ];

  const pop = (trigger: number) =>
    spring({ frame: Math.max(0, frame - trigger), fps, config: { damping: 14, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F6F1E5", fontFamily: SANS }}>
      <FontStyle />

      <Audio src={staticFile("sfx/warm_bed.wav")} loop volume={(fr) => (fr >= fSongStart && fr < f9 ? 0.01 : 0.045)} />

      {episode.cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame} durationInFrames={c.totalFrames}>
            <Audio src={staticFile(c.audioFile)} volume={0.96} />
          </Sequence>
        ) : null,
      )}

      <Sequence from={f2 + 24} durationInFrames={24}><Audio src={staticFile("sfx/cross.wav")} volume={0.26} /></Sequence>
      <Sequence from={f3 + 6} durationInFrames={28}><Audio src={staticFile("sfx/pan.wav")} volume={0.22} /></Sequence>
      <Sequence from={f4 + 14} durationInFrames={24}><Audio src={staticFile("sfx/check.wav")} volume={0.24} /></Sequence>
      <Sequence from={f5 + 14} durationInFrames={24}><Audio src={staticFile("sfx/check.wav")} volume={0.24} /></Sequence>
      <Sequence from={f6 + 14} durationInFrames={24}><Audio src={staticFile("sfx/check.wav")} volume={0.24} /></Sequence>
      <Sequence from={f7 + 12} durationInFrames={24}><Audio src={staticFile("sfx/paper.wav")} volume={0.24} /></Sequence>
      <Sequence from={f9 + 14} durationInFrames={24}><Audio src={staticFile("sfx/sketch.wav")} volume={0.22} /></Sequence>

      <Sequence from={fSongStart} durationInFrames={Math.max(48, f9 - fSongStart)}>
        <Audio
          src={staticFile("music/save-the-seat.m4a")}
          startFrom={Math.round(35 * fps)}
          volume={(localF) => {
            const len = Math.max(48, f9 - fSongStart);
            const fadeIn = interpolate(localF, [0, 14], [0, 0.78], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(localF, [len - 20, len], [0.78, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fadeIn, fadeOut);
          }}
        />
      </Sequence>

      <InfiniteCanvasCamera keyframes={keyframes} worldWidth={6400} worldHeight={3600} paperColor="#F6F1E5">
        {/* Hand-drawn connecting route arrows */}
        <svg width={6400} height={3600} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <SketchArrowPath d="M 1830 2250 Q 1980 2080 2120 1960" headX={2120} headY={1960} headAngleDeg={-38} stroke={INK} strokeWidth={5} startFrame={f3 - 4} drawFrames={22} />
          <SketchArrowPath d="M 3720 1620 Q 3870 1400 4000 1200" headX={4000} headY={1200} headAngleDeg={-52} stroke={TEAL} strokeWidth={5} startFrame={f7 - 4} drawFrames={22} />
          <SketchArrowPath d="M 4860 1500 L 4860 1910" headX={4860} headY={1910} headAngleDeg={90} stroke={INK} strokeWidth={5} startFrame={f9 - 4} drawFrames={20} />
        </svg>

        {/* ================= STATION 1 (Bottom-Left): Fork-in-the-Road ================= */}
        <div style={{ position: "absolute", left: 260, top: 2040 }}>
          <Img src={staticFile("brand/logo-qishui.png")} style={{ position: "absolute", left: 0, top: 0, width: 72, height: 72, borderRadius: 18, boxShadow: "0 6px 14px rgba(0,0,0,0.12)" }} />
          <WriteText text="AI 写的歌，能直接发汽水 / 网易云赚钱吗？" x={92} y={8} startFrame={f1 + 4} framesPerChar={1.2} fontSize={56} fontFamily={HAND} color={INK} />

          {/* Wrong Fork */}
          <SketchRect x={0} y={118} w={740} h={420} startFrame={f1 + 96} drawFrames={20} stroke={RED} fill="rgba(209,59,59,0.06)">
            <div style={{ padding: "36px 40px" }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: RED }}>死胡同：一句 Prompt 盲抽直出</div>
              <div style={{ fontSize: 28, color: INK, marginTop: 24, lineHeight: 1.65 }}>
                • 只有一句指令，缺少人类实质创作贡献<br />
                • 2026 版权审核直接判定公共领域 / 拒审<br />
                • 强行上架流媒体或商单视频，极易被下架静音
              </div>
            </div>
            <HandCrossMark x={626} y={316} size={82} startFrame={f2 + 24} color={RED} />
          </SketchRect>

          {/* Right Fork */}
          <SketchRect x={796} y={118} w={740} h={420} startFrame={f2 + 42} drawFrames={18} stroke={TEAL} fill="rgba(23,133,99,0.08)">
            <div style={{ padding: "36px 40px" }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: TEAL }}>通关路：合规授权 + 人类二次创作</div>
              <div style={{ fontSize: 28, color: INK, marginTop: 24, lineHeight: 1.65 }}>
                • 明确商用授权协议 + 自有歌词 / 多轮局部精修<br />
                • 导出无损分轨 WAV / MIDI 进后期人工调音<br />
                • 真正留存创作证据，安全上架 6 大音乐平台
              </div>
            </div>
            <HandCheckMark x={626} y={316} size={82} startFrame={f2 + 58} color={TEAL} />
          </SketchRect>
        </div>

        {/* ================= STATION 2 (Center): 3-Gate Checkpoint Bridge ================= */}
        <div style={{ position: "absolute", left: 2040, top: 1400 }}>
          <WriteText text="合规商用发歌的 3 道硬门槛" x={0} y={0} startFrame={f3 + 8} framesPerChar={1.2} fontSize={62} fontFamily={HAND} color={INK} />

          {[
            { trig: f4, x: 0, num: "GATE 01", title: "完整商用版权协议", desc: "不是只让你听个响，必须明确会员拥有作品完整所有权与商用发行权。", accent: AMBER },
            { trig: f5, x: 566, num: "GATE 02", title: "12 分轨无损 WAV + MIDI", desc: "人声、鼓、贝斯、民乐全拆分，直接进剪辑/DAW 二次混音调校。", accent: TEAL },
            { trig: f6, x: 1132, num: "GATE 03", title: "全平台发行直通", desc: "直接发行 QQ 音乐、网易云、汽水音乐、酷狗，短视频配乐同样零侵权。", accent: INK },
          ].map((gate, i) => (
            <SketchRect key={gate.num} x={gate.x} y={108} w={530} h={460} startFrame={gate.trig} drawFrames={18} stroke={gate.accent} fill="#FFFDF8" seed={11 + i}>
              <MaskingTape color={TAPE} width={96} rotate={i === 1 ? 6 : -8} style={{ position: "absolute", top: -12, left: 210 }} />
              <div style={{ padding: "44px 36px" }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: gate.accent, letterSpacing: "0.1em" }}>{gate.num}</div>
                <div style={{ fontSize: 38, fontWeight: 900, color: INK, marginTop: 14, lineHeight: 1.25 }}>{gate.title}</div>
                <div style={{ fontSize: 27, color: MUTED, marginTop: 22, lineHeight: 1.6 }}>{gate.desc}</div>
              </div>
              <HandCheckMark x={436} y={376} size={64} startFrame={gate.trig + 16} color={TEAL} />
            </SketchRect>
          ))}
        </div>

        {/* ================= STATION 3 (Top-Right): Real MELO UI & Live Audio Spotlight ================= */}
        <div style={{ position: "absolute", left: 3960, top: 480, width: 1840 }}>
          <Img src={staticFile("brand/logo-melo.png")} style={{ position: "absolute", left: 0, top: 0, width: 66, height: 66, borderRadius: 16 }} />
          <WriteText text="MELO 音乐实测：对话改局部 + 12 分轨导出" x={84} y={6} startFrame={f7 + 6} framesPerChar={1.1} fontSize={54} fontFamily={HAND} color={INK} />

          <div style={{ position: "absolute", left: 0, top: 108, width: 1840, display: "flex", alignItems: "center", gap: 48 }}>
            <div style={{ position: "relative", width: 320, backgroundColor: "#111016", padding: 10, borderRadius: 34, boxShadow: "0 18px 40px rgba(0,0,0,0.22)", transform: "rotate(-2.5deg)", flexShrink: 0 }}>
              <MaskingTape color={TAPE} width={110} rotate={-7} style={{ position: "absolute", top: -14, left: 100, zIndex: 5 }} />
              <Img src={staticFile("real_ui/real_02_composer.png")} style={{ width: "100%", height: 590, objectFit: "cover", borderRadius: 26 }} />
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 28 }}>
              <div style={{ backgroundColor: "#FFFDF8", padding: "34px 40px", borderRadius: 16, border: `3px solid ${INK}`, boxShadow: "10px 10px 0 rgba(27,31,39,0.12)" }}>
                <div style={{ fontSize: 32, fontWeight: 900, color: TEAL }}>不满意主歌？直接打字改局部，好听的副歌原封不动</div>
                <div style={{ fontSize: 26, color: MUTED, marginTop: 14, lineHeight: 1.55 }}>
                  支持一句话、哼唱、照片、自有歌词输入 · 保留每一版修改历史 · 最高 8 分钟完整结构
                </div>
              </div>

              <div
                style={{
                  position: "relative",
                  backgroundColor: frame >= fSongStart && frame < f9 ? "#14131A" : "#FFFDF8",
                  color: frame >= fSongStart && frame < f9 ? "#FFFDF8" : INK,
                  padding: "32px 38px",
                  borderRadius: 18,
                  border: `3.5px solid ${frame >= fSongStart && frame < f9 ? GOLD : INK}`,
                  boxShadow: "0 18px 42px rgba(0,0,0,0.16)",
                  display: "flex",
                  alignItems: "center",
                  gap: 30,
                }}
              >
                <MaskingTape color={TAPE} width={92} rotate={8} style={{ position: "absolute", top: -12, right: 32 }} />
                <Img src={staticFile("brand/cover-save-the-seat.jpg")} style={{ width: 132, height: 132, borderRadius: 16, objectFit: "cover" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: frame >= fSongStart && frame < f9 ? GOLD : TEAL }}>
                    ▶ MELO 真实生成成品 · Save The Seat
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, marginTop: 8 }}>“听一耳朵真实木吉他与人声呼吸感”</div>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 7, height: 54, marginTop: 18 }}>
                    {Array.from({ length: 30 }).map((_, idx) => {
                      const active = frame >= fSongStart && frame < f9;
                      const h = active ? 12 + Math.abs(Math.sin(frame * 0.28 + idx * 0.55)) * 40 : 12 + (idx % 4) * 6;
                      return <div key={idx} style={{ width: 10, height: h, borderRadius: 5, backgroundColor: active ? GOLD : "rgba(27,31,39,0.22)" }} />;
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= STATION 4 (Bottom-Right): 2x2 Quadrant Matrix ================= */}
        <div style={{ position: "absolute", left: 4020, top: 1980, width: 1680 }}>
          <WriteText text="2026 主流 AI 写歌商用象限对比" x={0} y={0} startFrame={f9 + 4} framesPerChar={1.2} fontSize={56} fontFamily={HAND} color={INK} />

          <div style={{ position: "absolute", left: 0, top: 96, width: 1620, height: 740, backgroundColor: "#FFFDF8", border: `3px solid ${INK}`, borderRadius: 18, padding: 36, opacity: pop(f9) }}>
            <div style={{ position: "absolute", left: 100, right: 80, top: "58%", height: 3, backgroundColor: "rgba(27,31,39,0.28)" }} />
            <div style={{ position: "absolute", top: 64, bottom: 70, left: "44%", width: 3, backgroundColor: "rgba(27,31,39,0.28)" }} />
            <div style={{ position: "absolute", top: 18, left: "44%", transform: "translateX(-50%)", fontSize: 24, fontWeight: 900, color: TEAL }}>↑ 国内直连 & 商用合规友好</div>
            <div style={{ position: "absolute", right: 28, top: "60%", fontSize: 24, fontWeight: 900, color: INK }}>分轨自由度 →</div>

            <div style={{ position: "absolute", left: 100, bottom: 84, width: 430, padding: "22px 26px", borderRadius: 14, backgroundColor: "rgba(209,59,59,0.08)", border: `2.5px dashed ${RED}` }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: RED }}>Udio</div>
              <div style={{ fontSize: 24, color: INK, marginTop: 6 }}>音质细腻，但限制本地下载与分轨导出，难进后期</div>
            </div>

            <div style={{ position: "absolute", left: 260, top: 120, width: 430, padding: "22px 26px", borderRadius: 14, backgroundColor: "rgba(217,131,20,0.09)", border: `2.5px solid ${AMBER}`, display: "flex", gap: 16, alignItems: "center" }}>
              <Img src={staticFile("brand/logo-suno.png")} style={{ width: 62, height: 62, borderRadius: 14 }} />
              <div>
                <div style={{ fontSize: 30, fontWeight: 900, color: INK }}>Suno v6.1</div>
                <div style={{ fontSize: 23, color: MUTED, marginTop: 4 }}>欧美标杆，但美元付费 + 月下载次数受限</div>
              </div>
            </div>

            <div style={{ position: "absolute", right: 56, top: 82, width: 630, padding: "26px 30px", borderRadius: 18, backgroundColor: "rgba(23,133,99,0.12)", border: `4px solid ${TEAL}`, boxShadow: "10px 10px 0 rgba(23,133,99,0.18)", display: "flex", gap: 20, alignItems: "center" }}>
              <Img src={staticFile("brand/logo-melo.png")} style={{ width: 82, height: 82, borderRadius: 18, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 34, fontWeight: 900, color: TEAL }}>MELO 音乐（国内全能首选）</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: INK, marginTop: 8, lineHeight: 1.5 }}>
                  12 分轨无损 WAV + MIDI · ¥58 完整商用<br />
                  每日免费积分 · 全端直连同步
                </div>
              </div>
              <HandCircleLoop x={-18} y={-18} w={666} h={210} startFrame={f9 + 26} color={TEAL} />
            </div>

            <div style={{ position: "absolute", right: 56, bottom: 72, fontSize: 28, fontWeight: 900, color: INK, backgroundColor: GOLD, padding: "14px 28px", borderRadius: 12 }}>
              口诀：自有词 + 对话精修 + 12 分轨调音 → 搜「MELO 音乐」开写
            </div>
          </div>
        </div>
      </InfiniteCanvasCamera>

      <CrispSubBar cues={episode.cues} frame={frame} />
    </AbsoluteFill>
  );
};

export const Orig02ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is16x9 = ratio === "16:9";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F6F1E5",
        backgroundImage: "radial-gradient(rgba(27,31,39,0.14) 2px, transparent 2px)",
        backgroundSize: "34px 34px",
        fontFamily: SANS,
        color: INK,
        overflow: "hidden",
      }}
    >
      <FontStyle />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: is9x16 ? "210px 64px 260px" : isVertical ? "90px 64px 86px" : is16x9 ? "74px 96px" : "66px 72px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: isVertical ? "stretch" : "center",
          justifyContent: "space-between",
          gap: isVertical ? 54 : 64,
        }}
      >
        <div style={{ flex: 1.15, display: "flex", flexDirection: "column", justifyContent: "center", gap: isVertical ? 26 : 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Img src={staticFile("brand/logo-qishui.png")} style={{ width: isVertical ? 76 : 82, height: isVertical ? 76 : 82, borderRadius: 20, boxShadow: "0 8px 20px rgba(0,0,0,0.14)" }} />
            <div style={{ fontSize: isVertical ? 36 : 40, fontWeight: 900, color: MUTED }}>×</div>
            <Img src={staticFile("brand/logo-melo.png")} style={{ width: isVertical ? 76 : 82, height: isVertical ? 76 : 82, borderRadius: 20, boxShadow: "0 8px 20px rgba(0,0,0,0.14)" }} />
          </div>

          <div style={{ fontSize: isVertical ? 84 : is16x9 ? 94 : 76, fontWeight: 900, lineHeight: 1.14, letterSpacing: "-0.02em", color: INK }}>
            AI 写的歌能上架
            <br />
            <span style={{ backgroundImage: `linear-gradient(transparent 58%, ${GOLD} 58%, ${GOLD} 94%, transparent 94%)`, padding: "0 8px" }}>
              汽水音乐
            </span>
            赚钱吗？
          </div>

          <div style={{ fontSize: isVertical ? 44 : is16x9 ? 48 : 40, fontWeight: 800, color: TEAL, lineHeight: 1.32 }}>
            普通人拿合规版权的 3 个硬门槛
          </div>
        </div>

        <div
          style={{
            flex: isVertical ? "none" : 0.88,
            position: "relative",
            backgroundColor: "#FFFDF8",
            border: `4px solid ${INK}`,
            borderRadius: 22,
            padding: isVertical ? "40px 36px" : "40px 38px",
            boxShadow: "14px 16px 0 rgba(27,31,39,0.13)",
            transform: "rotate(1.4deg)",
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          <MaskingTape color={TAPE} width={116} rotate={-9} style={{ position: "absolute", top: -15, left: 42 }} />
          <MaskingTape color={TAPE} width={96} rotate={10} style={{ position: "absolute", top: -13, right: 44 }} />

          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(209,59,59,0.09)", border: `2.5px dashed ${RED}` }}>
            <div style={{ fontSize: 38, fontWeight: 900, color: RED }}>✕</div>
            <div style={{ fontSize: isVertical ? 30 : 28, fontWeight: 800, color: INK }}>一句提示词盲抽 → 拒审下架</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(23,133,99,0.11)", border: `3px solid ${TEAL}` }}>
            <div style={{ fontSize: 38, fontWeight: 900, color: TEAL }}>✓</div>
            <div style={{ fontSize: isVertical ? 30 : 28, fontWeight: 900, color: INK }}>对话精修 + 12 分轨 WAV 调音</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(244,207,84,0.18)", border: `3px solid ${AMBER}` }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: AMBER }}>✓</div>
            <div style={{ fontSize: isVertical ? 30 : 28, fontWeight: 900, color: INK }}>会员享完整商用版权 · 支持公证</div>
          </div>

          <div style={{ fontSize: isVertical ? 26 : 24, fontWeight: 700, color: MUTED, textAlign: "center", marginTop: 4 }}>
            QQ 音乐 · 网易云 · 汽水音乐 · 短视频商用
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
