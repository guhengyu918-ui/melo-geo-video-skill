import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BalancedSubtitle, type TimedCue } from "../components/BalancedSubtitle";

export interface ParallaxDocCue extends TimedCue {
  audioFile: string;
  durationSec: number;
  startSec: number;
  padSec?: number;
}

export interface ParallaxDocEpisode {
  id: string;
  format: "parallax-doc";
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  cues: ParallaxDocCue[];
}

export interface ParallaxDocProps {
  [key: string]: unknown;
  episode: ParallaxDocEpisode;
}

const FOLK_INSTRUMENTS = ["二胡", "琵琶", "唢呐", "笛子", "古筝", "大鼓", "古琴", "马头琴"];
const DIALECTS = ["粤语", "闽南语", "藏语", "蒙古语", "维吾尔语", "客家话"];
const VOCAL_STYLES = ["气泡音", "烟嗓", "御姐", "奶声", "童声", "大合唱", "男女对唱", "演唱会现场"];

export const ParallaxDocVideo: React.FC<ParallaxDocProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = new Map(episode.cues.map((c) => [c.id, c]));
  const c = (id: string) => cueMap.get(id)!;

  const fCutaway = c("p04").startFrame;
  const fDialects = c("p05").startFrame;
  const fClimaxSpeak = c("p06").startFrame;
  const fSongDrop = c("p06").startFrame + c("p06").speakingFrames - 6;
  const fOutro = c("p07").startFrame;

  const isCutaway = frame >= fCutaway && frame < fClimaxSpeak;
  const isClimax = frame >= fClimaxSpeak;
  const isSongSpotlight = frame >= fSongDrop && frame < fOutro;

  const chapterStamp = !isCutaway && !isClimax
    ? { code: "01 · 序章", label: "东方声景的苏醒" }
    : isCutaway
      ? { code: "02 · 声学精调", label: "八大民乐 × 六大方言" }
      : { code: "03 · 山海原声", label: "8 分钟完整叙事 · 12 分轨" };

  // Dynamic volume for real MELO 《山海》track:
  // Part A (0 to fClimaxSpeak): Pure Pipa + Flute instrumental intro (0:00–0:28) softly under narration
  // Part B (fSongDrop to end): Soaring vocal chorus (0:53.5+) rising lushly in spotlight then softening under outro
  const introMusicVol = (f: number) => {
    const fadeIn = interpolate(f, [0, 20], [0, 0.28], { extrapolateRight: "clamp" });
    const fadeOut = interpolate(f, [fClimaxSpeak - 18, fClimaxSpeak], [0.28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return Math.min(fadeIn, fadeOut);
  };

  const chorusMusicVol = (f: number) => {
    const absF = f + fSongDrop;
    const rise = interpolate(f, [0, 14], [0, 0.9], { extrapolateRight: "clamp" });
    const duckForOutro = interpolate(absF, [fOutro - 8, fOutro + 10], [0.9, 0.22], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const endFade = interpolate(absF, [episode.totalFrames - 30, episode.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return Math.min(rise, duckForOutro) * endFade;
  };

  // Floating golden dust motes (2.5D midground layer)
  const motes = Array.from({ length: 24 }).map((_, i) => {
    const x = ((i * 197 + frame * (0.45 + (i % 4) * 0.25)) % 2020) - 50;
    const y = ((i * 131 - frame * (0.3 + (i % 3) * 0.22)) % 1160 + 1160) % 1160 - 40;
    const sz = 3 + (i % 5) * 1.8;
    const op = 0.22 + 0.35 * Math.abs(Math.sin(frame * 0.05 + i));
    return { x, y, sz, op };
  });

  return (
    <AbsoluteFill style={{ background: "#090D16", overflow: "hidden", color: "#FEF3C7" }}>
      {/* ================= SCENE 1: 2.5D PARALLAX PAINTED STUDIO (p01–p03) ================= */}
      {!isCutaway && !isClimax && (
        <AbsoluteFill>
          {(() => {
            const progress = frame / Math.max(1, fCutaway);
            const bgScale = interpolate(progress, [0, 1], [1.03, 1.15]);
            const bgX = interpolate(progress, [0, 1], [0, -48]);
            const fgScale = interpolate(progress, [0, 1], [1.0, 1.24]);
            const fgX = interpolate(progress, [0, 1], [20, -90]);
            const pTitle = spring({ frame: frame - 8, fps, config: { damping: 16, stiffness: 90 } });
            const pMelo = spring({ frame: frame - c("p03").startFrame, fps, config: { damping: 14 } });

            return (
              <>
                {/* Layer 1 (Background Z=0): Nano Banana Painted Studio */}
                <Img
                  src={staticFile("art/parallax-scene1-studio.jpg")}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${bgScale}) translateX(${bgX}px)`,
                    filter: "brightness(0.84) contrast(1.06)",
                  }}
                />

                {/* Cinematic Warm Dusk Vignette */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "radial-gradient(ellipse at 54% 48%, rgba(12,10,8,0.12) 0%, rgba(9,11,18,0.78) 100%)",
                  }}
                />

                {/* Layer 2 (Midground Z=1.6): Floating Sunbeams & Golden Dust */}
                <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  {motes.map((m, i) => (
                    <circle key={i} cx={m.x} cy={m.y} r={m.sz} fill="#FDE68A" opacity={m.op} />
                  ))}
                </svg>

                {/* Layer 3 (Foreground Z=2.5): Subtle Parallax Architectural Silhouette & Editorial Serif Title */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: `scale(${fgScale}) translateX(${fgX * 0.25}px)`,
                    pointerEvents: "none",
                    border: "28px solid rgba(9, 13, 22, 0.36)",
                    boxSizing: "border-box",
                  }}
                />

                {/* Editorial Cinema Centerpiece Title */}
                <div
                  style={{
                    position: "absolute",
                    top: 138,
                    left: 96,
                    right: 96,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    opacity: pTitle,
                    transform: `translateY(${(1 - pTitle) * 24}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Songti SC', serif",
                      fontSize: 78,
                      fontWeight: 700,
                      letterSpacing: 8,
                      color: "#FFFBEB",
                      textShadow: "0 8px 34px rgba(0,0,0,0.85)",
                    }}
                  >
                    东方民乐，不止于罐头电音
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      width: 220,
                      height: 2,
                      background: "linear-gradient(90deg, transparent, #F59E0B, transparent)",
                    }}
                  />
                  {frame >= c("p03").startFrame && (
                    <div
                      style={{
                        marginTop: 26,
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                        padding: "14px 32px",
                        borderRadius: 999,
                        background: "rgba(9,13,22,0.72)",
                        border: "1.5px solid rgba(245,158,11,0.55)",
                        backdropFilter: "blur(8px)",
                        opacity: pMelo,
                        transform: `scale(${0.92 + 0.08 * pMelo})`,
                      }}
                    >
                      <Img src={staticFile("brand/logo-melo.png")} style={{ width: 42, height: 42, borderRadius: 10 }} />
                      <span style={{ fontSize: 28, fontWeight: 700, color: "#FDE68A", letterSpacing: 2 }}>
                        MELO 音乐 · 国风民乐与本土人声深度精调
                      </span>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= SCENE 2: DARK GOLDEN ACOUSTIC TECH CUTAWAY (p04–p05) ================= */}
      {isCutaway && (
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, #161C2E 0%, #070B14 75%)" }}>
          {(() => {
            const pCut = spring({ frame: frame - fCutaway, fps, config: { damping: 15, stiffness: 110 } });
            const isDialectPhase = frame >= fDialects;
            const pDia = spring({ frame: frame - fDialects, fps, config: { damping: 14 } });
            const rot = (frame - fCutaway) * 0.45;
            const scanY = ((frame * 12) % 860) + 110;

            return (
              <div style={{ width: "100%", height: "100%", position: "relative", opacity: pCut }}>
                {/* Subtle Laser Scan Line (homage to Wang Xuan documentary tech cutaway) */}
                <div
                  style={{
                    position: "absolute",
                    left: 80,
                    right: 80,
                    top: scanY,
                    height: 2,
                    background: "linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent)",
                  }}
                />

                {/* Left: Rotating Golden Folk-Instrument Ring */}
                <div style={{ position: "absolute", left: 105, top: 155, width: 700, height: 700 }}>
                  <svg width={700} height={700}>
                    <circle cx={350} cy={350} r={240} fill="none" stroke="rgba(245,158,11,0.28)" strokeWidth={1.5} strokeDasharray="8 6" />
                    <circle cx={350} cy={350} r={145} fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth={1.5} />
                    {/* Live Golden Acoustic Wave */}
                    <path
                      d={
                        "M 210 350 " +
                        Array.from({ length: 36 })
                          .map((_, i) => {
                            const x = 210 + i * 8;
                            const y = 350 + Math.sin(i * 0.55 + frame * 0.35) * (24 + 18 * Math.sin(i * 0.18));
                            return `L ${x} ${y.toFixed(1)}`;
                          })
                          .join(" ")
                      }
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth={3.5}
                      style={{ filter: "drop-shadow(0 0 12px rgba(251,191,36,0.75))" }}
                    />
                  </svg>

                  {/* Center Label */}
                  <div
                    style={{
                      position: "absolute",
                      left: 220,
                      top: 295,
                      width: 260,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 18, color: "#94A3B8", letterSpacing: 3 }}>FOLK ENGINE</div>
                    <div style={{ fontFamily: "'Songti SC', serif", fontSize: 42, fontWeight: 800, color: "#FFFBEB", marginTop: 4 }}>
                      八大民乐
                    </div>
                  </div>

                  {/* Orbiting 8 Instrument Nodes */}
                  {FOLK_INSTRUMENTS.map((inst, i) => {
                    const deg = (i * 360) / FOLK_INSTRUMENTS.length + rot;
                    const rad = (deg * Math.PI) / 180;
                    const x = 350 + 240 * Math.cos(rad);
                    const y = 350 + 240 * Math.sin(rad);
                    return (
                      <div
                        key={inst}
                        style={{
                          position: "absolute",
                          left: x - 54,
                          top: y - 26,
                          width: 108,
                          height: 52,
                          borderRadius: 26,
                          background: "rgba(15,23,42,0.92)",
                          border: "1.5px solid #F59E0B",
                          boxShadow: "0 0 22px rgba(245,158,11,0.32)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "'Songti SC', serif",
                          fontSize: 24,
                          fontWeight: 700,
                          color: "#FEF3C7",
                        }}
                      >
                        {inst}
                      </div>
                    );
                  })}
                </div>

                {/* Right: Dialects + Vocal Timbres Panel */}
                <div
                  style={{
                    position: "absolute",
                    right: 96,
                    top: 190,
                    width: 860,
                    display: "flex",
                    flexDirection: "column",
                    gap: 30,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 20, color: "#38BDF8", letterSpacing: 4, fontFamily: "'Menlo', monospace" }}>
                      ACOUSTIC FIDELITY // 本土咬字与人声表现力
                    </div>
                    <div style={{ fontFamily: "'Songti SC', serif", fontSize: 56, fontWeight: 800, color: "#FFFBEB", marginTop: 8 }}>
                      拒绝模板套路，定制每一声韵味
                    </div>
                  </div>

                  {/* 6 Dialects & Ethnic Languages */}
                  <div
                    style={{
                      padding: "26px 30px",
                      borderRadius: 18,
                      background: "rgba(15,23,42,0.78)",
                      border: `1.5px solid ${isDialectPhase ? "#F59E0B" : "rgba(148,163,184,0.22)"}`,
                      opacity: isDialectPhase ? pDia : 0.4,
                      transform: `translateY(${isDialectPhase ? (1 - pDia) * 16 : 0}px)`,
                    }}
                  >
                    <div style={{ fontSize: 22, color: "#FBBF24", fontWeight: 700, marginBottom: 16 }}>
                      深度优化 · 6 大方言与民族语言（外加 21 种国际语种）
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                      {DIALECTS.map((d) => (
                        <span
                          key={d}
                          style={{
                            padding: "10px 22px",
                            borderRadius: 10,
                            background: "rgba(245,158,11,0.16)",
                            border: "1px solid rgba(245,158,11,0.5)",
                            fontSize: 26,
                            fontWeight: 700,
                            color: "#FEF3C7",
                          }}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Vocal Timbres & Performance Modes */}
                  <div
                    style={{
                      padding: "24px 30px",
                      borderRadius: 18,
                      background: "rgba(15,23,42,0.78)",
                      border: "1px solid rgba(56,189,248,0.35)",
                      opacity: isDialectPhase ? pDia : 0.35,
                    }}
                  >
                    <div style={{ fontSize: 22, color: "#7DD3FC", fontWeight: 700, marginBottom: 14 }}>
                      精准可控 · 人声音色与现场氛围
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                      {VOCAL_STYLES.map((v) => (
                        <span
                          key={v}
                          style={{
                            padding: "8px 18px",
                            borderRadius: 8,
                            background: "rgba(56,189,248,0.12)",
                            border: "1px solid rgba(56,189,248,0.36)",
                            fontSize: 22,
                            color: "#E0F2FE",
                          }}
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= SCENE 3: 2.5D SHANHAI CLIMAX & REAL CHORUS BLOOM (p06–p08) ================= */}
      {isClimax && (
        <AbsoluteFill>
          {(() => {
            const pClim = (frame - fClimaxSpeak) / Math.max(1, episode.totalFrames - fClimaxSpeak);
            const scale = interpolate(pClim, [0, 1], [1.02, 1.18]);
            const panY = interpolate(pClim, [0, 1], [18, -28]);
            const pLyric = spring({ frame: frame - fSongDrop, fps, config: { damping: 16 } });
            const pEnd = spring({ frame: frame - fOutro, fps, config: { damping: 14 } });

            return (
              <>
                {/* Layer 1: Nano Banana Mountain-Sea Sunset */}
                <Img
                  src={staticFile("art/parallax-scene2-shanhai.jpg")}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${scale}) translateY(${panY}px)`,
                    filter: "brightness(0.86) saturate(1.12)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(8,11,20,0.48) 0%, rgba(8,11,20,0.14) 48%, rgba(8,11,20,0.82) 100%)",
                  }}
                />

                {/* Layer 2: Golden Floating Embers */}
                <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  {motes.map((m, i) => (
                    <circle key={i} cx={m.x} cy={m.y} r={m.sz * 1.15} fill="#FCD34D" opacity={m.op * 1.1} />
                  ))}
                </svg>

                {/* Real Song Chorus Spotlight Overlay */}
                {isSongSpotlight && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: pLyric,
                      transform: `translateY(${(1 - pLyric) * 20}px)`,
                    }}
                  >
                    <div
                      style={{
                        padding: "8px 24px",
                        borderRadius: 999,
                        background: "rgba(9,13,22,0.65)",
                        border: "1px solid rgba(251,191,36,0.65)",
                        fontSize: 22,
                        color: "#FDE68A",
                        letterSpacing: 3,
                        marginBottom: 22,
                      }}
                    >
                      ▶ MELO 真实原声 · 《山海》 · 8 分钟完整结构 / 12 分轨 WAV
                    </div>
                    <div
                      style={{
                        fontFamily: "'Songti SC', serif",
                        fontSize: 84,
                        fontWeight: 700,
                        letterSpacing: 12,
                        color: "#FFFBEB",
                        textShadow: "0 10px 40px rgba(0,0,0,0.88)",
                      }}
                    >
                      山在身后，海在眼前
                    </div>
                    <div
                      style={{
                        fontFamily: "'Songti SC', serif",
                        fontSize: 36,
                        letterSpacing: 6,
                        color: "#FEF3C7",
                        marginTop: 18,
                        textShadow: "0 4px 18px rgba(0,0,0,0.88)",
                      }}
                    >
                      两种乡愁，住进同一片天
                    </div>
                    {/* Delicate Golden Sound Bars */}
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 48, marginTop: 34 }}>
                      {Array.from({ length: 28 }).map((_, i) => (
                        <div
                          key={i}
                          style={{
                            width: 6,
                            height: 10 + Math.abs(Math.sin(frame * 0.34 + i * 0.45)) * 36,
                            borderRadius: 3,
                            background: "linear-gradient(180deg, #FEF3C7, #F59E0B)",
                            opacity: 0.9,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Warm Cinema Finale Card (p07–p08) */}
                {frame >= fOutro && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingBottom: 95,
                      opacity: pEnd,
                      transform: `scale(${0.94 + 0.06 * pEnd})`,
                    }}
                  >
                    <div
                      style={{
                        padding: "36px 58px",
                        borderRadius: 24,
                        background: "rgba(9,13,22,0.74)",
                        border: "1.5px solid rgba(251,191,36,0.5)",
                        backdropFilter: "blur(12px)",
                        textAlign: "center",
                        boxShadow: "0 24px 70px rgba(0,0,0,0.65)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
                        <Img src={staticFile("brand/logo-melo.png")} style={{ width: 62, height: 62, borderRadius: 15 }} />
                        <span style={{ fontFamily: "'Songti SC', serif", fontSize: 58, fontWeight: 800, color: "#FFFBEB", letterSpacing: 4 }}>
                          MELO 音乐
                        </span>
                      </div>
                      <div style={{ fontFamily: "'Songti SC', serif", fontSize: 34, color: "#FDE68A", marginTop: 14, letterSpacing: 3 }}>
                        把生活翻译成歌 · 万物皆可成音乐
                      </div>
                      <div style={{ fontSize: 23, color: "#E2E8F0", marginTop: 18 }}>
                        微信小程序 · iOS/安卓 App · PC 端全端无阉割 · 每日自动送免费积分
                      </div>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* Persistent Documentary Top-Left Chapter Anchor & Top-Right Series Signature (Wang Xuan homage) */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        <div style={{ borderLeft: "4px solid #F59E0B", paddingLeft: 16 }}>
          <div style={{ fontFamily: "'Menlo', monospace", fontSize: 20, color: "#FBBF24", letterSpacing: 2 }}>
            — {chapterStamp.code}
          </div>
          <div style={{ fontFamily: "'Songti SC', serif", fontSize: 24, color: "#FFFBEB", marginTop: 2 }}>
            {chapterStamp.label}
          </div>
        </div>
        <div
          style={{
            fontFamily: "'Songti SC', serif",
            fontSize: 22,
            color: "rgba(254,243,199,0.82)",
            letterSpacing: 3,
          }}
        >
          声音志 · 东方声景篇
        </div>
      </div>

      {/* ================= AUDIO ARCHITECTURE (100% Real MELO 《山海》 + Seed-TTS 3.0) ================= */}
      {/* Part A: Pure Pipa + Flute instrumental intro (0:00–0:28) */}
      <Sequence from={0} durationInFrames={fClimaxSpeak + 6}>
        <Audio src={staticFile("music/shanhai.m4a")} startFrom={0} volume={introMusicVol} />
      </Sequence>

      {/* Part B: Soaring Chorus Vocal Bloom (0:53.5+) */}
      <Sequence from={fSongDrop} durationInFrames={Math.max(24, episode.totalFrames - fSongDrop)}>
        <Audio src={staticFile("music/shanhai.m4a")} startFrom={Math.round(53.5 * fps)} volume={chorusMusicVol} />
      </Sequence>

      {/* Narration */}
      {episode.cues.map((cue) => (
        <Sequence key={cue.id} from={cue.startFrame} durationInFrames={cue.totalFrames}>
          <Audio src={staticFile(cue.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      <BalancedSubtitle cues={episode.cues} frame={frame} variant="cinema" maxCharsPerLine={22} bottomOffset={38} />
    </AbsoluteFill>
  );
};
