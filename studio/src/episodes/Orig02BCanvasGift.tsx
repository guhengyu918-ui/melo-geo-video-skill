import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  HandCheckMark,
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
import type { OrigCue } from "./Orig02ACanvasQishui";

export interface Orig02BEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: OrigCue[];
}

export type Orig02BProps = { [key: string]: unknown; episode: Orig02BEpisode };

const INK = "#221E1B";
const MUTED = "#6D645C";
const CORAL = "#D94C3D";
const TEAL = "#1C8868";
const WARM = "#E49A28";
const GOLD = "#F7D96B";
const TAPE = "rgba(235, 198, 128, 0.78)";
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

const VerticalSubBar: React.FC<{ cues: OrigCue[]; frame: number }> = ({ cues, frame }) => {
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
  const lines = splitBalancedLines(shown.replace(/[，。；]+$/, ""), 15);
  return (
    <div style={{ position: "absolute", left: 48, right: 48, bottom: 180, display: "flex", justifyContent: "center", zIndex: 40, pointerEvents: "none" }}>
      <div
        style={{
          backgroundColor: "rgba(30, 24, 20, 0.82)",
          padding: "14px 28px",
          borderRadius: 16,
          color: "#FFFDF8",
          fontSize: 38,
          fontWeight: 700,
          fontFamily: SANS,
          textAlign: "center",
          lineHeight: 1.38,
          boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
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
 * 02B（9:16 原生竖版 · 3600×7200 纵向手账无限长卷穿梭！）
 * 选题：把合照和名字写成一首专属歌，0 乐理 3 分钟送出王炸礼物
 */
export const Orig02BCanvasGift: React.FC<Orig02BProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueById = useMemo(() => new Map(episode.cues.map((c) => [c.id, c])), [episode.cues]);
  const f = (id: string, fb: number) => cueById.get(id)?.startFrame ?? fb;

  const f1 = f("g01", 0);
  const f2 = f("g02", 218);
  const f3 = f("g03", 344);
  const f4 = f("g04", 567);
  const f5 = f("g05", 810);
  const f6 = f("g06", 1063);
  const f7 = f("g07", 1331);
  const f8 = f("g08", 1573);
  const fSongStart = f6 + Math.max(12, (cueById.get("g06")?.speakingFrames ?? 60) - 8);
  const fZoomOut = f8 + 8;

  // Hold rock-solid on each station while narrated, then glide smoothly down on chapter transitions
  const keyframes: CameraKeyframe[] = [
    { frame: f1, x: 1800, y: 740, zoom: 1.32 },
    { frame: f2, x: 1800, y: 780, zoom: 1.3 },
    { frame: f3 - 10, x: 1800, y: 780, zoom: 1.24 },
    { frame: f3 + 14, x: 1800, y: 2140, zoom: 1.32 },
    { frame: f4 - 10, x: 1800, y: 2140, zoom: 1.32 },
    { frame: f4 + 14, x: 1800, y: 3200, zoom: 1.32 },
    { frame: f5 - 10, x: 1800, y: 3200, zoom: 1.32 },
    { frame: f5 + 14, x: 1800, y: 4220, zoom: 1.32 },
    { frame: f6 - 10, x: 1800, y: 4220, zoom: 1.32 },
    { frame: f6 + 14, x: 1800, y: 5280, zoom: 1.34 },
    { frame: f7 - 10, x: 1800, y: 5280, zoom: 1.34 },
    { frame: f7 + 14, x: 1800, y: 6120, zoom: 1.3 },
    { frame: f8 - 8, x: 1800, y: 6120, zoom: 1.26 },
    { frame: fZoomOut, x: 1800, y: 3420, zoom: 0.36 },
  ];

  const pop = (trigger: number) =>
    spring({ frame: Math.max(0, frame - trigger), fps, config: { damping: 14, stiffness: 145 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FBF5E9", fontFamily: SANS }}>
      <FontStyle />

      <Audio src={staticFile("sfx/warm_bed.wav")} loop volume={(fr) => (fr >= fSongStart && fr < f7 ? 0.01 : 0.045)} />

      {episode.cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame} durationInFrames={c.totalFrames}>
            <Audio src={staticFile(c.audioFile)} volume={0.96} />
          </Sequence>
        ) : null,
      )}

      <Sequence from={f1 + 26} durationInFrames={22}><Audio src={staticFile("sfx/cross.wav")} volume={0.24} /></Sequence>
      <Sequence from={f3 + 8} durationInFrames={24}><Audio src={staticFile("sfx/paper.wav")} volume={0.24} /></Sequence>
      <Sequence from={f4 + 8} durationInFrames={24}><Audio src={staticFile("sfx/sketch.wav")} volume={0.22} /></Sequence>
      <Sequence from={f5 + 14} durationInFrames={24}><Audio src={staticFile("sfx/check.wav")} volume={0.24} /></Sequence>

      <Sequence from={fSongStart} durationInFrames={Math.max(48, f7 - fSongStart)}>
        <Audio
          src={staticFile("music/save-the-seat.m4a")}
          startFrom={Math.round(52 * fps)}
          volume={(localF) => {
            const len = Math.max(48, f7 - fSongStart);
            const fadeIn = interpolate(localF, [0, 14], [0, 0.8], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(localF, [len - 20, len], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fadeIn, fadeOut);
          }}
        />
      </Sequence>

      <InfiniteCanvasCamera keyframes={keyframes} worldWidth={3600} worldHeight={7200} paperColor="#FBF5E9">
        <svg width={3600} height={7200} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <SketchArrowPath d="M 1800 1320 L 1800 1620" headX={1800} headY={1620} headAngleDeg={90} stroke={INK} strokeWidth={5} startFrame={f2 + 12} drawFrames={20} />
          <SketchArrowPath d="M 1800 2580 L 1800 2780" headX={1800} headY={2780} headAngleDeg={90} stroke={TEAL} strokeWidth={5} startFrame={f4 - 6} drawFrames={20} />
          <SketchArrowPath d="M 1800 3640 L 1800 3820" headX={1800} headY={3820} headAngleDeg={90} stroke={WARM} strokeWidth={5} startFrame={f5 - 6} drawFrames={20} />
          <SketchArrowPath d="M 1800 4680 L 1800 4840" headX={1800} headY={4840} headAngleDeg={90} stroke={CORAL} strokeWidth={5} startFrame={f6 - 6} drawFrames={20} />
          <SketchArrowPath d="M 1800 5680 L 1800 5840" headX={1800} headY={5840} headAngleDeg={90} stroke={TEAL} strokeWidth={5} startFrame={f7 - 6} drawFrames={20} />
        </svg>

        {/* CHAPTER 1 (y=360..1300): Old Gift Receipt vs Custom Song */}
        <div style={{ position: "absolute", left: 1320, top: 360 }}>
          <WriteText text="别再送千篇一律的礼物了" x={0} y={0} startFrame={f1 + 4} framesPerChar={1.2} fontSize={74} fontFamily={HAND} color={INK} />

          <SketchRect x={0} y={120} w={460} h={390} startFrame={f1 + 12} drawFrames={16} stroke={MUTED} fill="#FFFFFF">
            <div style={{ padding: "36px 30px", fontSize: 34, color: MUTED, lineHeight: 1.9, textDecoration: "line-through" }}>
              • 盲买口红色号<br />
              • 撞款香水围巾<br />
              • 随手转发祝福
            </div>
            <HandCrossMark x={356} y={290} size={78} startFrame={f1 + 26} color={CORAL} />
          </SketchRect>

          <SketchRect x={496} y={120} w={460} h={390} startFrame={f1 + 36} drawFrames={16} stroke={CORAL} fill="rgba(217,76,61,0.08)">
            <MaskingTape color={TAPE} width={96} rotate={8} style={{ position: "absolute", top: -12, right: 32 }} />
            <div style={{ padding: "36px 30px" }}>
              <div style={{ fontSize: 42, fontWeight: 900, color: CORAL, lineHeight: 1.3 }}>写一首带 TA 名字的专属歌</div>
              <div style={{ fontSize: 28, color: INK, marginTop: 22, lineHeight: 1.55 }}>不懂乐理、五音不全<br />3 分钟就能做出成品</div>
            </div>
          </SketchRect>
        </div>

        {/* CHAPTER 2 (y=1680..2560): Photo + Memory Input with Taped Real MELO UI */}
        <div style={{ position: "absolute", left: 1320, top: 1680, width: 960 }}>
          <WriteText text="① 传张合照 + 写两句回忆" x={0} y={0} startFrame={f3 + 4} framesPerChar={1.2} fontSize={68} fontFamily={HAND} color={TEAL} />
          <div style={{ position: "absolute", left: 0, top: 112, width: 960, display: "flex", gap: 36, alignItems: "center" }}>
            <div style={{ position: "relative", width: 340, backgroundColor: "#111016", padding: 10, borderRadius: 34, boxShadow: "0 18px 42px rgba(0,0,0,0.22)", transform: "rotate(-2deg)", flexShrink: 0 }}>
              <MaskingTape color={TAPE} width={104} rotate={-6} style={{ position: "absolute", top: -14, left: 110, zIndex: 5 }} />
              <Img src={staticFile("real_ui/real_02_composer.png")} style={{ width: "100%", height: 640, objectFit: "cover", borderRadius: 26 }} />
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ backgroundColor: "#FFFFFF", border: `3px solid ${INK}`, borderRadius: 18, padding: "28px 30px", boxShadow: "8px 8px 0 rgba(34,30,27,0.1)" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: WARM }}>直接扔进 MELO 音乐：</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: INK, marginTop: 14, lineHeight: 1.5 }}>
                  “帮我把这张海边合照，写成送给林夏的生日民谣，加上她爱喝热拿铁的小习惯。”
                </div>
              </div>
              <div style={{ backgroundColor: GOLD, border: `3px solid ${INK}`, borderRadius: 16, padding: "22px 28px", fontSize: 28, fontWeight: 900, color: INK }}>
                支持照片 / 文字 / 哼唱 / 自有歌词混合输入
              </div>
            </div>
          </div>
        </div>

        {/* CHAPTER 3 (y=2820..3620): Style & Dialect Grid */}
        <div style={{ position: "absolute", left: 1320, top: 2820, width: 960 }}>
          <WriteText text="② 选 TA 最爱听的曲风或方言" x={0} y={0} startFrame={f4 + 4} framesPerChar={1.2} fontSize={66} fontFamily={HAND} color={INK} />
          <div style={{ position: "absolute", left: 0, top: 112, width: 960, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            {[
              { t: "温暖校园民谣", s: "木吉他 + 温柔人声", bg: "#FFFFFF", bd: WARM },
              { t: "复古粤语老歌", s: "地道粤语咬字超戳长辈", bg: "#FFFFFF", bd: CORAL },
              { t: "松弛 R&B / 流行", s: "送恋人朋友氛围拉满", bg: "#FFFFFF", bd: TEAL },
              { t: "哼两句清唱成曲", s: "顺着你的旋律直接编曲", bg: "rgba(247,217,107,0.34)", bd: INK },
            ].map((item, idx) => {
              const p = pop(f4 + 12 + idx * 10);
              return (
                <div
                  key={item.t}
                  style={{
                    backgroundColor: item.bg,
                    border: `3.5px solid ${item.bd}`,
                    borderRadius: 20,
                    padding: "32px 28px",
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                    boxShadow: "8px 10px 0 rgba(34,30,27,0.08)",
                  }}
                >
                  <div style={{ fontSize: 36, fontWeight: 900, color: INK }}>{item.t}</div>
                  <div style={{ fontSize: 26, color: MUTED, marginTop: 12 }}>{item.s}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CHAPTER 4 (y=3860..4660): Local Lyric Refinement */}
        <div style={{ position: "absolute", left: 1320, top: 3860, width: 960 }}>
          <WriteText text="③ 哪里不满意？聊天就能局部改" x={0} y={0} startFrame={f5 + 4} framesPerChar={1.2} fontSize={64} fontFamily={HAND} color={CORAL} />
          <div style={{ position: "absolute", left: 0, top: 108, width: 960, backgroundColor: "#FFFFFF", border: `3.5px solid ${INK}`, borderRadius: 22, padding: "40px 42px", boxShadow: "12px 12px 0 rgba(34,30,27,0.1)" }}>
            <MaskingTape color={TAPE} width={110} rotate={-5} style={{ position: "absolute", top: -14, left: 410 }} />
            <div style={{ fontSize: 28, color: MUTED, textDecoration: "line-through" }}>旧版副歌：鼓点太重，氛围不够温柔</div>
            <div style={{ fontSize: 34, fontWeight: 900, color: TEAL, marginTop: 22 }}>
              直接说：“把副歌换成温暖木吉他，人声更贴耳一点”
            </div>
            <div style={{ position: "relative", marginTop: 28, paddingLeft: 74, fontSize: 30, fontWeight: 800, color: INK }}>
              <HandCheckMark x={0} y={-8} size={56} startFrame={f5 + 22} color={TEAL} />
              好听的段落原封不动，精准精修！
            </div>
          </div>
        </div>

        {/* CHAPTER 5 (y=4880..5660): Taped Vinyl Song Spotlight */}
        <div style={{ position: "absolute", left: 1320, top: 4880, width: 960 }}>
          <div
            style={{
              backgroundColor: frame >= fSongStart && frame < f7 ? "#151319" : "#FFFFFF",
              color: frame >= fSongStart && frame < f7 ? "#FFFDF8" : INK,
              border: `4px solid ${frame >= fSongStart && frame < f7 ? GOLD : INK}`,
              borderRadius: 26,
              padding: "44px 40px",
              boxShadow: "0 22px 48px rgba(0,0,0,0.18)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            <Img src={staticFile("brand/cover-save-the-seat.jpg")} style={{ width: 220, height: 220, borderRadius: "50%", objectFit: "cover", border: `5px solid ${GOLD}` }} />
            <div style={{ fontSize: 26, fontWeight: 800, color: GOLD }}>▶ MELO 真实成品原声 · Save The Seat</div>
            <div style={{ fontSize: 38, fontWeight: 900, textAlign: "center" }}>“我永远为你留着身旁的座位”</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 56 }}>
              {Array.from({ length: 24 }).map((_, i) => {
                const on = frame >= fSongStart && frame < f7;
                const h = on ? 12 + Math.abs(Math.sin(frame * 0.28 + i * 0.6)) * 42 : 14 + (i % 4) * 6;
                return <div key={i} style={{ width: 10, height: h, borderRadius: 5, backgroundColor: on ? GOLD : "rgba(34,30,27,0.2)" }} />;
              })}
            </div>
          </div>
        </div>

        {/* CHAPTER 6 (y=5880..6500): Vertical Summary Card */}
        <div style={{ position: "absolute", left: 1320, top: 5880, width: 960 }}>
          <div style={{ backgroundColor: "#FFFFFF", border: `4px solid ${INK}`, borderRadius: 24, padding: "44px 42px", boxShadow: "12px 14px 0 rgba(28,136,104,0.18)", display: "flex", alignItems: "center", gap: 28 }}>
            <Img src={staticFile("brand/logo-melo.png")} style={{ width: 104, height: 104, borderRadius: 24 }} />
            <div>
              <div style={{ fontSize: 44, fontWeight: 900, color: INK }}>搜「MELO 音乐」直接玩</div>
              <div style={{ fontSize: 28, color: TEAL, fontWeight: 800, marginTop: 10 }}>每日零点送免费积分 · 轻度写歌零成本</div>
              <div style={{ fontSize: 25, color: MUTED, marginTop: 8 }}>支持无损音频导出，还能单首确权留纪念</div>
            </div>
          </div>
        </div>
      </InfiniteCanvasCamera>

      <VerticalSubBar cues={episode.cues} frame={frame} />
    </AbsoluteFill>
  );
};

export const Orig02BCover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is16x9 = ratio === "16:9";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FBF5E9",
        backgroundImage: "radial-gradient(rgba(34,30,27,0.13) 2px, transparent 2px)",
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
          padding: is9x16 ? "215px 62px 260px" : isVertical ? "88px 62px 84px" : is16x9 ? "74px 96px" : "66px 72px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: isVertical ? "center" : "space-between",
          gap: is9x16 ? 78 : isVertical ? 56 : 64,
        }}
      >
        <div style={{ flex: isVertical ? "none" : 1.15, width: isVertical ? "100%" : undefined, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: isVertical ? 88 : is16x9 ? 96 : 78, fontWeight: 900, lineHeight: 1.14, letterSpacing: "-0.02em", color: INK }}>
            把合照和名字
            <br />
            <span style={{ backgroundImage: `linear-gradient(transparent 58%, ${GOLD} 58%, ${GOLD} 94%, transparent 94%)`, padding: "0 8px" }}>
              写成一首专属歌
            </span>
          </div>
          <div style={{ fontSize: isVertical ? 44 : is16x9 ? 46 : 38, fontWeight: 800, color: CORAL, lineHeight: 1.32 }}>
            不懂乐理也能 3 分钟送出王炸礼物
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 6 }}>
            <Img src={staticFile("brand/logo-melo.png")} style={{ width: 58, height: 58, borderRadius: 14 }} />
            <div style={{ fontSize: isVertical ? 30 : 28, fontWeight: 800, color: MUTED }}>MELO 音乐 · 照片 / 哼唱一键成歌</div>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            width: isVertical ? 640 : is16x9 ? 520 : 440,
            backgroundColor: "#FFFFFF",
            padding: "24px 24px 44px",
            borderRadius: 18,
            border: `4px solid ${INK}`,
            boxShadow: "14px 16px 0 rgba(34,30,27,0.14)",
            transform: "rotate(-2.2deg)",
          }}
        >
          <MaskingTape color={TAPE} width={120} rotate={-8} style={{ position: "absolute", top: -16, left: "38%" }} />
          <Img src={staticFile("brand/cover-save-the-seat.jpg")} style={{ width: "100%", height: isVertical ? 380 : 340, objectFit: "cover", borderRadius: 10 }} />
          <div style={{ marginTop: 22, fontSize: isVertical ? 36 : is16x9 ? 31 : 25, fontFamily: HAND, color: INK, textAlign: "center", whiteSpace: "nowrap" }}>
            “给在乎的人，写一首专属的歌”
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
