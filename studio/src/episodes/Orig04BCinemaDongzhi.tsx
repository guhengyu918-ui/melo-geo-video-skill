import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FilmGrainOverlay } from "../components/EditorialPrimitives";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";
import type { OrigCue } from "./Orig02ACanvasQishui";

export interface Orig04BEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: OrigCue[];
}

export type Orig04BProps = { [key: string]: unknown; episode: Orig04BEpisode };

const SERIF = '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif';
const SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

const SnowParticles: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
    {Array.from({ length: 28 }).map((_, i) => {
      const x = ((i * 137 + Math.sin(frame * 0.03 + i) * 36) % 1120) - 20;
      const y = ((frame * (1.2 + (i % 4) * 0.45) + i * 119) % 2020) - 50;
      const sz = 4 + (i % 4) * 2.4;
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
            backgroundColor: "rgba(255, 250, 240, 0.78)",
            boxShadow: `0 0 ${sz * 2}px rgba(255,248,236,0.55)`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const FilmVerticalSub: React.FC<{ cues: OrigCue[]; frame: number }> = ({ cues, frame }) => {
  const active = cues.find((c) => {
    const st = c.startFrame ?? 0;
    const sp = c.speakingFrames ?? c.totalFrames ?? 60;
    return frame >= st && frame < st + sp + 6;
  });
  if (!active) return null;
  const st = active.startFrame ?? 0;
  const sp = Math.max(12, active.speakingFrames ?? 60);
  const segs = active.text
    .split(/(?<=[，。！？—])/)
    .map((s) => s.trim())
    .filter(Boolean);
  let shown = active.text;
  if (segs.length > 1) {
    const tw = segs.reduce((a, s) => a + s.length, 0) || 1;
    const r = Math.min(0.999, Math.max(0, (frame - st) / sp));
    let acc = 0;
    for (const seg of segs) {
      acc += seg.length / tw;
      if (r < acc) {
        shown = seg;
        break;
      }
    }
  }
  const lines = splitBalancedLines(shown.replace(/[，。—]+$/, ""), 15);
  return (
    <div style={{ position: "absolute", left: 56, right: 56, bottom: 210, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, zIndex: 35, pointerEvents: "none" }}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            color: "#FFFBF2",
            fontFamily: SERIF,
            fontSize: 42,
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.42,
            letterSpacing: "0.04em",
            textShadow: "0 4px 18px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.7)",
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

/**
 * 04B（9:16 原生竖屏 · 冬至归乡电影胶片情绪画卷）
 * 选题：冬至将至，把手机里那张回家的车票，写成一首送给家人的温柔民谣
 * 全程 3 张 9:16 竖屏电影插画 + 官网式极简悬浮对话气泡（零假手机壳！）+ MELO 真实成品曲《Save The Seat》贯穿全程情绪！
 */
export const Orig04BCinemaDongzhi: React.FC<Orig04BProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = useMemo(() => new Map(episode.cues.map((c) => [c.id, c])), [episode.cues]);
  const f = (id: string, fb: number) => cueMap.get(id)?.startFrame ?? fb;

  const f1 = f("d01", 0);
  const f2 = f("d02", 156);
  const f3 = f("d03", 276);
  const f4 = f("d04", 431);
  const f5 = f("d05", 721);
  const fSongBloom = f4 + Math.max(18, (cueMap.get("d04")?.speakingFrames ?? 140) - 10);

  const act1Op = interpolate(frame, [f3 - 22, f3 + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const act2Op = Math.min(
    interpolate(frame, [f3 - 22, f3 + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [f4 + 60, f4 + 92], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const act3Op = interpolate(frame, [f4 + 60, f4 + 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const isSpotlight = frame >= fSongBloom && frame < f5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0E", fontFamily: SANS, overflow: "hidden" }}>
      {/* Part A: Custom-composed Winter Solstice fingerstyle guitar + felt piano underscore (ZERO vocals, ZERO drums!) */}
      <Sequence from={0} durationInFrames={fSongBloom + 10}>
        <Audio
          src={staticFile("bgm/04b_dongzhi_winter_guitar_v1.m4a")}
          startFrom={0}
          volume={(fr) => {
            const fi = interpolate(fr, [0, 22], [0, 0.36], { extrapolateRight: "clamp" });
            const fo = interpolate(fr, [fSongBloom - 18, fSongBloom + 8], [0.36, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
      </Sequence>

      {/* Part B: 100% REAL MELO-generated Chinese Winter Solstice song 《冬夜留着的那盏灯》 blooming at Act 3! */}
      <Sequence from={fSongBloom} durationInFrames={Math.max(48, episode.totalFrames - fSongBloom)}>
        <Audio
          src={staticFile("music/melo-custom/dongzhi_lantern.m4a")}
          startFrom={Math.round(118.5 * fps)}
          volume={(lf) => {
            const absF = lf + fSongBloom;
            const rise = interpolate(lf, [0, 8], [0, 0.94], { extrapolateRight: "clamp" });
            const duck = interpolate(absF, [f5 - 10, f5 + 14], [0.94, 0.28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const endF = interpolate(absF, [episode.totalFrames - 30, episode.totalFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(rise, duck) * endF;
          }}
        />
      </Sequence>

      {episode.cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame ?? 0} durationInFrames={c.totalFrames ?? 120}>
            <Audio src={staticFile(c.audioFile)} volume={0.96} />
          </Sequence>
        ) : null,
      )}

      {/* ACT 1: Snowy Dusk Train Window */}
      {act1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: act1Op }}>
          <Img
            src={staticFile("art/orig04b_train_window.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [0, f3], [1.02, 1.12], { extrapolateRight: "clamp" })})`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,12,18,0.28) 0%, rgba(10,12,18,0.06) 45%, rgba(10,12,18,0.72) 100%)" }} />
          {/* Poetic vertical calligraphy stamp top-right */}
          <div style={{ position: "absolute", right: 72, top: 220, writingMode: "vertical-rl", fontFamily: SERIF, fontSize: 54, fontWeight: 700, color: "rgba(255,248,234,0.92)", letterSpacing: "0.22em", textShadow: "0 6px 24px rgba(0,0,0,0.65)" }}>
            冬至 · 归途
          </div>
        </AbsoluteFill>
      )}

      {/* ACT 2: Steaming Dumplings & Train Ticket on Warm Wooden Table + Subtle Official 51melo.com Floating Bubble */}
      {act2Op > 0.01 && (
        <AbsoluteFill style={{ opacity: act2Op }}>
          <Img
            src={staticFile("art/orig04b_winter_table.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [f3 - 20, f4 + 90], [1.1, 1.02], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(12,10,8,0.22) 0%, rgba(12,10,8,0.08) 42%, rgba(10,9,8,0.76) 100%)" }} />

          {/* Authentic 51melo.com minimal floating chat bubble (ZERO fake phone shell!) */}
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              bottom: 390,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              opacity: spring({ frame: Math.max(0, frame - (f3 + 12)), fps, config: { damping: 16 } }),
              transform: `translateY(${interpolate(spring({ frame: Math.max(0, frame - (f3 + 12)), fps, config: { damping: 16 } }), [0, 1], [32, 0])}px)`,
            }}
          >
            {/* User bubble */}
            <div style={{ alignSelf: "flex-end", maxWidth: "82%", backgroundColor: "rgba(255, 250, 240, 0.94)", color: "#181412", padding: "22px 28px", borderRadius: "24px 24px 6px 24px", fontSize: 32, fontWeight: 700, lineHeight: 1.45, boxShadow: "0 14px 36px rgba(0,0,0,0.34)" }}>
              把这张冬至回家的车票，写成一首温柔民谣，送给等我吃饭的爸妈。
            </div>
            {/* MELO song card bubble */}
            {frame >= f4 - 8 && (
              <div
                style={{
                  alignSelf: "flex-start",
                  backgroundColor: "rgba(15, 14, 18, 0.88)",
                  border: "1.5px solid rgba(255, 232, 180, 0.36)",
                  padding: "20px 26px",
                  borderRadius: "24px 24px 24px 6px",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.44)",
                }}
              >
                <Img src={staticFile("brand/logo-melo.png")} style={{ width: 64, height: 64, borderRadius: 16 }} />
                <div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#FFF8EA" }}>《冬夜留着的那盏灯》</div>
                  <div style={{ fontSize: 23, color: "#F6D58B", marginTop: 4 }}>MELO 音乐 · 温暖木吉他中文民谣已生成</div>
                </div>
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* ACT 3: Snowy Lantern Courtyard Home + Full Song Emotion Bloom */}
      {act3Op > 0.01 && (
        <AbsoluteFill style={{ opacity: act3Op }}>
          <Img
            src={staticFile("art/orig04b_starry_home.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [f4 + 60, episode.totalFrames], [1.02, 1.13], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,10,16,0.36) 0%, rgba(8,10,16,0.12) 48%, rgba(8,9,14,0.82) 100%)" }} />

          {isSpotlight && (
            <div style={{ position: "absolute", left: 60, right: 60, top: 340, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 18 }}>
              <div style={{ fontSize: 26, color: "#F6D58B", letterSpacing: "0.14em", fontWeight: 700 }}>
                ▶ MELO 真实原声 · 《冬夜留着的那盏灯》
              </div>
              <div style={{ fontFamily: SERIF, fontSize: 52, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.42, textShadow: "0 8px 30px rgba(0,0,0,0.75)" }}>
                “冬至夜深，锅里翻滚着滚烫的饺子”
              </div>
            </div>
          )}

          {frame >= f5 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(9, 10, 14, 0.54)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 28,
                padding: "0 72px",
                textAlign: "center",
                opacity: spring({ frame: Math.max(0, frame - f5), fps, config: { damping: 16 } }),
              }}
            >
              <Img src={staticFile("brand/logo-melo.png")} style={{ width: 112, height: 112, borderRadius: 26 }} />
              <div style={{ fontFamily: SERIF, fontSize: 56, fontWeight: 700, color: "#FFF8EA", lineHeight: 1.35 }}>
                万物皆可成音乐
              </div>
              <div style={{ fontSize: 32, color: "rgba(255,244,218,0.9)" }}>
                搜「MELO 音乐」 · 把冬天的牵挂写成歌
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      <SnowParticles frame={frame} />
      <FilmGrainOverlay vignetteOpacity={0.34} />
      {!isSpotlight && <FilmVerticalSub cues={episode.cues} frame={frame} />}
    </AbsoluteFill>
  );
};

/** 04B 专属纯电影胶片海报封面（ZERO 胶囊/时间戳/废话！） */
export const Orig04BCover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is16x9 = ratio === "16:9";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0E", fontFamily: SANS, overflow: "hidden" }}>
      <Img
        src={staticFile(isVertical ? "art/orig04b_train_window.jpg" : "art/orig04b_winter_table.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isVertical
            ? "linear-gradient(180deg, rgba(10,12,18,0.12) 0%, rgba(10,12,18,0.04) 44%, rgba(10,11,16,0.82) 74%, rgba(8,9,13,0.96) 100%)"
            : "linear-gradient(90deg, rgba(10,9,8,0.88) 0%, rgba(10,9,8,0.5) 52%, rgba(10,9,8,0.12) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: is9x16 ? "0 64px 320px" : isVertical ? "0 64px 92px" : is16x9 ? "0 96px" : "0 72px",
          display: "flex",
          flexDirection: "column",
          justifyContent: isVertical ? "flex-end" : "center",
          alignItems: "flex-start",
          gap: 20,
        }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontSize: isVertical ? 84 : is16x9 ? 94 : 76,
            fontWeight: 800,
            lineHeight: 1.18,
            color: "#FFFFFF",
            textShadow: "0 8px 34px rgba(0,0,0,0.72)",
          }}
        >
          冬至快到了
          <br />
          <span style={{ color: "#FFE29A" }}>把回家的车票写成歌</span>
        </div>
        <div style={{ fontSize: isVertical ? 34 : 36, fontWeight: 600, color: "rgba(255,247,232,0.92)", textShadow: "0 4px 16px rgba(0,0,0,0.75)" }}>
          MELO 音乐 · 传一张照片送给在乎的人
        </div>
      </div>
    </AbsoluteFill>
  );
};
