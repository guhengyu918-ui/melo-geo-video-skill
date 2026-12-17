import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FilmGrainOverlay } from "../components/EditorialPrimitives";
import { BalancedSubtitle } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";
import type { OrigCue } from "./Orig02ACanvasQishui";

export interface Orig04AEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: OrigCue[];
}

export type Orig04AProps = { [key: string]: unknown; episode: Orig04AEpisode };

const SERIF = '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif';
const SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

/** Floating golden dust/lantern embers over classical cinema frames */
const GoldenMotes: React.FC<{ frame: number; count?: number }> = ({ frame, count = 24 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
    {Array.from({ length: count }).map((_, i) => {
      const x = ((i * 193 + frame * (0.4 + (i % 3) * 0.25)) % 2040) - 60;
      const y = 1120 - (((frame * (0.8 + (i % 4) * 0.35) + i * 97) % 1200));
      const sz = 4 + (i % 4) * 2.5;
      const op = 0.25 + Math.abs(Math.sin(frame * 0.05 + i)) * 0.55;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: sz,
            height: sz,
            borderRadius: "50%",
            backgroundColor: "#FFD98A",
            boxShadow: `0 0 ${sz * 3}px rgba(255, 206, 110, 0.85)`,
            opacity: op,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/**
 * 04A（16:9 宽银幕 · 100% 原创 2.5D 分层电影画卷）
 * 选题：《太平年》《逐玉》国风 OST 出圈：东方民乐的魂，AI 能写出来吗？
 * 彻底零塑料：摒弃旧样片中段深蓝圆盘，全程用 3 张全新 16:9 宋风电影厚涂插画 + 宣纸纵排竖书诗笺 + MELO《山海》真实国风器乐与副歌绽放！
 */
export const Orig04ACinemaTaipingnian: React.FC<Orig04AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = useMemo(() => new Map(episode.cues.map((c) => [c.id, c])), [episode.cues]);
  const f = (id: string, fb: number) => cueMap.get(id)?.startFrame ?? fb;

  const f1 = f("p01", 0);
  const f2 = f("p02", 188);
  const f3 = f("p03", 346);
  const f4 = f("p04", 514);
  const f5 = f("p05", 715);
  const f6 = f("p06", 1038);
  const fSongBloom = f5 + Math.max(18, (cueMap.get("p05")?.speakingFrames ?? 160) - 10);

  const act1Op = interpolate(frame, [f3 - 22, f3 + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const act2Op = Math.min(
    interpolate(frame, [f3 - 22, f3 + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [f5 - 24, f5 + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const act3Op = interpolate(frame, [f5 - 24, f5 + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s1Scale = interpolate(frame, [0, f3], [1.02, 1.13], { extrapolateRight: "clamp" });
  const s1PanX = interpolate(frame, [0, f3], [0, -28], { extrapolateRight: "clamp" });
  const s2Scale = interpolate(frame, [f3 - 20, f5], [1.12, 1.02], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s3Scale = interpolate(frame, [f5 - 20, episode.totalFrames], [1.02, 1.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const isSpotlight = frame >= fSongBloom && frame < f6;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A0C", fontFamily: SANS, overflow: "hidden" }}>
      {/* Part A: Custom-composed Song-Dynasty bamboo xiao + guzheng + pipa cinema underscore (ZERO competing vocals!) */}
      <Sequence from={0} durationInFrames={fSongBloom + 10}>
        <Audio
          src={staticFile("bgm/04a_song_rain_guofeng_v1.m4a")}
          startFrom={0}
          volume={(fr) => {
            const fi = interpolate(fr, [0, 22], [0, 0.36], { extrapolateRight: "clamp" });
            const fo = interpolate(fr, [fSongBloom - 18, fSongBloom + 8], [0.36, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
      </Sequence>

      {/* Part B: Soaring Real MELO 《山海》 Chorus blooming in Act 3! */}
      <Sequence from={fSongBloom} durationInFrames={Math.max(48, episode.totalFrames - fSongBloom)}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(53.5 * fps)}
          volume={(lf) => {
            const absF = lf + fSongBloom;
            const rise = interpolate(lf, [0, 14], [0, 0.92], { extrapolateRight: "clamp" });
            const duck = interpolate(absF, [f6 - 10, f6 + 12], [0.92, 0.26], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const endFade = interpolate(absF, [episode.totalFrames - 30, episode.totalFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(rise, duck) * endFade;
          }}
        />
      </Sequence>

      {/* Voiceover cues */}
      {episode.cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame ?? 0} durationInFrames={c.totalFrames ?? 120}>
            <Audio src={staticFile(c.audioFile)} volume={0.96} />
          </Sequence>
        ) : null,
      )}

      {/* ACT 1 PAINTING: Song-Dynasty Lantern Bridge in Misty Rain */}
      {act1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: act1Op }}>
          <Img
            src={staticFile("art/orig04a_song_lantern.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s1Scale}) translateX(${s1PanX}px)` }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,10,14,0.42) 0%, rgba(8,10,14,0.12) 45%, rgba(8,10,14,0.72) 100%)" }} />
          {/* Poetic widescreen opening title */}
          <div
            style={{
              position: "absolute",
              left: 112,
              top: 136,
              opacity: interpolate(frame, [10, 34, f2 - 10, f2 + 12], [0, 1, 1, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            <div style={{ fontFamily: SERIF, fontSize: 82, fontWeight: 700, color: "#FFF7E4", letterSpacing: "0.08em", textShadow: "0 8px 32px rgba(0,0,0,0.65)" }}>
              一曲国风里的山河气
            </div>
            <div style={{ width: 120, height: 3, backgroundColor: "#E8C374", marginTop: 22 }} />
          </div>
        </AbsoluteFill>
      )}

      {/* ACT 2 PAINTING: Candlelit Rosewood Pipa & Bamboo Flute on Xuan Rice Paper (ZERO dark-navy plastic cards!) */}
      {act2Op > 0.01 && (
        <AbsoluteFill style={{ opacity: act2Op }}>
          <Img
            src={staticFile("art/orig04a_pipa_macro.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s2Scale})` }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(12,9,7,0.78) 0%, rgba(12,9,7,0.22) 52%, rgba(12,9,7,0.68) 100%)" }} />

          {/* Warm Translucent Xuan Rice-Paper Vertical Calligraphic Ribbons */}
          <div style={{ position: "absolute", left: 108, top: 140, display: "flex", gap: 22 }}>
            {["二胡滑音", "琵琶轮指", "唢呐破阵", "古筝留白"].map((label, idx) => {
              const p = spring({ frame: Math.max(0, frame - (f3 + 12 + idx * 14)), fps, config: { damping: 16 } });
              return (
                <div
                  key={label}
                  style={{
                    writingMode: "vertical-rl",
                    backgroundColor: "rgba(248, 240, 224, 0.88)",
                    color: "#221912",
                    fontFamily: SERIF,
                    fontSize: 34,
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    padding: "26px 16px",
                    borderRadius: 6,
                    borderTop: "5px solid #B6422C",
                    boxShadow: "0 16px 36px rgba(0,0,0,0.38)",
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [-40, 0])}px)`,
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>

          {/* Right-side Dialect & Vocal Nuance Rice-Paper Note appearing at Cue 4 */}
          {frame >= f4 - 6 && (
            <div
              style={{
                position: "absolute",
                right: 100,
                top: 170,
                width: 570,
                backgroundColor: "rgba(24, 18, 14, 0.78)",
                borderLeft: "5px solid #E8C374",
                padding: "36px 40px",
                color: "#FFF7E6",
                opacity: spring({ frame: Math.max(0, frame - f4), fps, config: { damping: 16 } }),
              }}
            >
              <div style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 700, color: "#F6D58B", whiteSpace: "nowrap" }}>八大民乐 × 六大方言精调</div>
              <div style={{ fontSize: 28, color: "rgba(255,247,230,0.9)", marginTop: 22, lineHeight: 1.7 }}>
                二胡 · 琵琶 · 唢呐 · 笛子 · 古筝 · 大鼓 · 古琴 · 马头琴
              </div>
              <div style={{ fontSize: 26, color: "rgba(246,213,139,0.88)", marginTop: 14, lineHeight: 1.6 }}>
                粤语 · 闽南语 · 藏语 · 蒙古语 · 维吾尔语 · 客家话自然咬字
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ACT 3 PAINTING: Epic Ink-Gold Mountain Dawn + Real MELO 《山海》 Chorus Bloom */}
      {act3Op > 0.01 && (
        <AbsoluteFill style={{ opacity: act3Op }}>
          <Img
            src={staticFile("art/orig04a_mountain_dawn.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s3Scale})` }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,12,18,0.28) 0%, rgba(10,12,18,0.14) 50%, rgba(8,8,12,0.8) 100%)" }} />

          {/* Pure Poetic Lyric Spotlight during real vocal bloom */}
          {isSpotlight && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
                opacity: spring({ frame: Math.max(0, frame - fSongBloom), fps, config: { damping: 18 } }),
              }}
            >
              <div style={{ fontSize: 26, letterSpacing: "0.2em", color: "#F6D58B", fontWeight: 700 }}>
                ▶ MELO 真实生成原声 · 《山海》 · 12 分轨无损 WAV
              </div>
              <div style={{ fontFamily: SERIF, fontSize: 76, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.1em", textShadow: "0 10px 36px rgba(0,0,0,0.75)" }}>
                山在身后，海在眼前
              </div>
              <div style={{ fontFamily: SERIF, fontSize: 48, color: "#FCE7B2", letterSpacing: "0.08em", textShadow: "0 6px 24px rgba(0,0,0,0.72)" }}>
                两种乡愁，住进同一片天
              </div>
            </div>
          )}

          {/* Clean Poetic Brand Outro */}
          {frame >= f6 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(9, 9, 13, 0.56)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 26,
                opacity: spring({ frame: Math.max(0, frame - f6), fps, config: { damping: 16 } }),
              }}
            >
              <Img src={staticFile("brand/logo-melo.png")} style={{ width: 108, height: 108, borderRadius: 24, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }} />
              <div style={{ fontFamily: SERIF, fontSize: 64, fontWeight: 700, color: "#FFF8EA", letterSpacing: "0.08em" }}>
                把你心里的江湖，翻译成歌
              </div>
              <div style={{ fontSize: 30, color: "rgba(255,244,218,0.88)", letterSpacing: "0.06em" }}>
                搜「MELO 音乐」 · 每日免费积分 · 全端无阉割同步
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      <GoldenMotes frame={frame} count={26} />
      <FilmGrainOverlay vignetteOpacity={0.38} />
      {/* Subtle 2.35:1 cinema letterbox bars */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 54, backgroundColor: "#050507", zIndex: 35 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 54, backgroundColor: "#050507", zIndex: 35 }} />

      {!isSpotlight && <BalancedSubtitle cues={episode.cues} frame={frame} variant="cinema" maxCharsPerLine={26} bottomOffset={76} />}
    </AbsoluteFill>
  );
};

/** 04A 专属纯电影海报风封面（ZERO 黑胶囊/时间戳/2.5D标签！） */
export const Orig04ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is16x9 = ratio === "16:9";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A0D", fontFamily: SANS, overflow: "hidden" }}>
      <Img
        src={staticFile("art/orig04a_song_lantern.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isVertical
            ? "linear-gradient(180deg, rgba(8,10,14,0.18) 0%, rgba(8,10,14,0.06) 40%, rgba(8,10,14,0.84) 74%, rgba(6,7,10,0.96) 100%)"
            : "linear-gradient(90deg, rgba(7,9,13,0.88) 0%, rgba(7,9,13,0.52) 52%, rgba(7,9,13,0.14) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: is9x16 ? "0 64px 310px" : isVertical ? "0 64px 96px" : is16x9 ? "0 96px" : "0 72px",
          display: "flex",
          flexDirection: "column",
          justifyContent: isVertical ? "flex-end" : "center",
          alignItems: "flex-start",
          gap: 22,
        }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontSize: isVertical ? 82 : is16x9 ? 94 : 76,
            fontWeight: 800,
            lineHeight: 1.18,
            color: "#FFFFFF",
            textShadow: "0 8px 34px rgba(0,0,0,0.72)",
          }}
        >
          《太平年》国风出圈后
          <br />
          <span style={{ color: "#F7D68A" }}>AI 能写出真民乐的魂吗？</span>
        </div>

        <div style={{ fontSize: isVertical ? 34 : 36, fontWeight: 600, color: "rgba(255,247,230,0.92)", letterSpacing: "0.04em", textShadow: "0 4px 16px rgba(0,0,0,0.75)" }}>
          MELO 音乐实听 · 二胡琵琶与六大方言原声
        </div>
      </div>
    </AbsoluteFill>
  );
};
