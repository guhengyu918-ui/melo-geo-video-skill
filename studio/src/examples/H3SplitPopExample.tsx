import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { splitBalancedLines } from "../components/BalancedSubtitle";

export interface H3TimedSub {
  startRatio: number;
  endRatio: number;
  text: string;
}

export interface H3SplitClip {
  id: string;
  duration: number;
  spokenLine: string;
  subtitles?: H3TimedSub[];
  actionDesc?: string;
  localFile: string;
  actualDurationSec: number;
}

export interface H3SplitEpisode {
  id: string;
  aspect: string;
  presenterLocalFile: string;
  clips: H3SplitClip[];
  fps?: number;
}

export interface H3SplitPopProps {
  [key: string]: unknown;
  episode: H3SplitEpisode;
}

const BRIDGE_SEC = 4.6;

export function computeH3Timeline(episode: H3SplitEpisode, fps = 24) {
  const clips = episode.clips || [];
  const d = (idx: number) => Math.round((clips[idx]?.actualDurationSec || clips[idx]?.duration || 10) * fps);
  const f0 = 0;
  const len0 = d(0);
  const f1 = f0 + len0;
  const len1 = d(1);
  const f2 = f1 + len1;
  const len2 = d(2);
  const fBridge = f2 + len2;
  const lenBridge = Math.round(BRIDGE_SEC * fps);
  const f3 = fBridge + lenBridge;
  const len3 = d(3);
  const totalFrames = f3 + len3;
  return { f0, len0, f1, len1, f2, len2, fBridge, lenBridge, f3, len3, totalFrames };
}

/** Crisp Editorial Sunburst Background (Zero dark-blue SaaS grid!) */
const PopSunburst: React.FC<{ bg: string; ray: string; frame: number }> = ({ bg, ray, frame }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: bg,
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: -340,
        top: -340,
        width: 1760,
        height: 1760,
        background: `repeating-conic-gradient(from ${(frame * 0.22) % 360}deg, ${ray} 0deg 10deg, transparent 10deg 20deg)`,
        opacity: 0.42,
      }}
    />
  </div>
);

/** Real 3x Live h.51melo.com Phone Frame (clean editorial hardware silhouette, ZERO fake green WeChat chrome) */
const RealLivePhone: React.FC<{
  src: string;
  width: number;
  height: number;
  rotate?: number;
  zoom?: number;
  panY?: number;
  shadowColor?: string;
}> = ({ src, width, height, rotate = 0, zoom = 1, panY = 0, shadowColor = "rgba(20,12,32,0.38)" }) => (
  <div
    style={{
      width,
      height,
      borderRadius: 42,
      background: "#121016",
      padding: 10,
      border: "3.5px solid #181026",
      boxShadow: `12px 14px 0 ${shadowColor}`,
      transform: `rotate(${rotate}deg)`,
      overflow: "hidden",
      flexShrink: 0,
    }}
  >
    <div style={{ width: "100%", height: "100%", borderRadius: 33, overflow: "hidden", background: "#050506" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "top center",
          transform: `scale(${zoom}) translateY(${panY}px)`,
        }}
      />
    </div>
  </div>
);

export const H3SplitPopVideo: React.FC<H3SplitPopProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeH3Timeline(episode, fps);
  const clips = episode.clips;

  const isSeg0 = frame >= tl.f0 && frame < tl.f1;
  const isSeg1 = frame >= tl.f1 && frame < tl.f2;
  const isSeg2 = frame >= tl.f2 && frame < tl.fBridge;
  const isBridge = frame >= tl.fBridge && frame < tl.f3;
  const isSeg3 = frame >= tl.f3;

  const getClipSub = (clipIdx: number, clipStart: number, clipLen: number) => {
    const clip = clips[clipIdx];
    if (!clip) return "";
    const ratio = (frame - clipStart) / Math.max(1, clipLen);
    if (clip.subtitles && clip.subtitles.length > 0) {
      const hit = clip.subtitles.find((s) => ratio >= s.startRatio && ratio < s.endRatio);
      return hit ? hit.text : clip.subtitles[clip.subtitles.length - 1].text;
    }
    return clip.spokenLine;
  };

  const activeLine = isSeg0
    ? getClipSub(0, tl.f0, tl.len0)
    : isSeg1
      ? getClipSub(1, tl.f1, tl.len1)
      : isSeg2
        ? getClipSub(2, tl.f2, tl.len2)
        : isSeg3
          ? getClipSub(3, tl.f3, tl.len3)
          : "";

  const subLines = activeLine ? splitBalancedLines(activeLine, 17) : [];

  // Smooth upbeat Neo-Soul BGM ducked gently under presenter speech, muted cleanly during real 《山海》 full-screen bridge
  const bgmVolume = (f: number) => {
    if (f >= tl.fBridge - 6 && f <= tl.f3 + 4) return 0;
    const fadeOut = interpolate(f, [tl.totalFrames - 24, tl.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return 0.11 * fadeOut;
  };

  // Ticker marquee offset
  const marqueeX = -((frame * 3.4) % 980);

  // Cute die-cut presenter reaction pop-out near the end of Seg 1 ("月卡才五十八!")
  const showPopOut = isSeg1 && frame >= tl.f1 + Math.round(5.0 * fps) && frame < tl.f2 - 6;
  const pPopOut = spring({
    frame: frame - (tl.f1 + Math.round(5.0 * fps)),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  return (
    <AbsoluteFill style={{ background: "#140D22", overflow: "hidden", fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif" }}>
      {/* ================= TOP 41% ZONE: REAL MINIMAX H3 PRESENTER (1080×792) ================= */}
      {!isBridge && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1080,
            height: 792,
            overflow: "hidden",
            background: "#1B1512",
          }}
        >
          {clips[0]?.localFile && (
            <Sequence from={tl.f0} durationInFrames={tl.len0}>
              <OffthreadVideo
                src={staticFile(clips[0].localFile)}
                style={{ width: 1080, height: 810, objectFit: "cover", objectPosition: "center 20%" }}
              />
            </Sequence>
          )}
          {clips[1]?.localFile && (
            <Sequence from={tl.f1} durationInFrames={tl.len1}>
              <OffthreadVideo
                src={staticFile(clips[1].localFile)}
                style={{ width: 1080, height: 810, objectFit: "cover", objectPosition: "center 20%" }}
              />
            </Sequence>
          )}
          {clips[2]?.localFile && (
            <Sequence from={tl.f2} durationInFrames={tl.len2}>
              <OffthreadVideo
                src={staticFile(clips[2].localFile)}
                style={{ width: 1080, height: 810, objectFit: "cover", objectPosition: "center 20%" }}
              />
            </Sequence>
          )}
          {clips[3]?.localFile && (
            <Sequence from={tl.f3} durationInFrames={tl.len3}>
              <OffthreadVideo
                src={staticFile(clips[3].localFile)}
                style={{ width: 1080, height: 810, objectFit: "cover", objectPosition: "center 20%" }}
              />
            </Sequence>
          )}

          {/* Subtle warm bottom vignette on presenter seam for clean caption legibility */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 155,
              background: "linear-gradient(180deg, transparent 0%, rgba(16,10,24,0.72) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      )}

      {/* ================= EDITORIAL SEAM TICKER RIBBON (Y: 792..844) ================= */}
      {!isBridge && (
        <div
          style={{
            position: "absolute",
            top: 792,
            left: 0,
            width: 1080,
            height: 52,
            background: "#181026",
            borderTop: "3px solid #FFE44D",
            borderBottom: "3px solid #181026",
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            zIndex: 25,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 36,
              whiteSpace: "nowrap",
              transform: `translateX(${marqueeX}px)`,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 2,
              color: "#FFE44D",
            }}
          >
            {[0, 1, 2].map((k) => (
              <span key={k}>
                SUNO v6.1 vs MELO 音乐 ★ 线上实测 ★ 每日零点送 50 积分 ★ 12 分轨无损 WAV ★ 月卡 ¥58 ★ 微信小程序直开 ★
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ================= BOTTOM 56% ZONE: POP-EDITORIAL + LIVE h.51melo.com UI (Y: 844..1920) ================= */}
      {!isBridge && (
        <div
          style={{
            position: "absolute",
            top: 844,
            left: 0,
            width: 1080,
            height: 1076,
            overflow: "hidden",
          }}
        >
          {/* ---------- SEG 0: SUNO v6.1 PAYWALL (Deep Plum Pop Sunburst) ---------- */}
          {isSeg0 && (
            <AbsoluteFill>
              <PopSunburst bg="#2B1348" ray="#43206E" frame={frame} />
              {(() => {
                const lf = frame - tl.f0;
                const pHead = spring({ frame: lf, fps, config: { damping: 14, stiffness: 150 } });
                const pPay = spring({ frame: lf - Math.round(2.8 * fps), fps, config: { damping: 11, stiffness: 190 } });
                const cards = [
                  { tag: "免费用户", val: "锁死 v6-mini", rot: -5 },
                  { tag: "v6.1 权限", val: "仅美元付费墙", rot: -1.5 },
                  { tag: "国内访问", val: "网络折腾门槛", rot: 2 },
                  { tag: "本土版权", val: "无国产合规链", rot: 5.5 },
                ];
                return (
                  <div style={{ position: "relative", width: "100%", height: "100%", padding: "58px 54px 72px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    {/* Top Giant Pop Header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 30, transform: `scale(${0.88 + 0.12 * pHead})`, opacity: pHead }}>
                      <div
                        style={{
                          width: 148,
                          height: 148,
                          borderRadius: 34,
                          overflow: "hidden",
                          border: "5px solid #181026",
                          boxShadow: "10px 10px 0 #FFE44D",
                          flexShrink: 0,
                        }}
                      >
                        <Img src={staticFile("brand/logo-suno.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div
                          style={{
                            display: "inline-block",
                            padding: "6px 18px",
                            background: "#FF477E",
                            color: "#FFF",
                            border: "3px solid #181026",
                            fontSize: 24,
                            fontWeight: 900,
                            transform: "rotate(-2deg)",
                          }}
                        >
                          2026.12 热点实测
                        </div>
                        <div style={{ fontSize: 92, fontWeight: 900, color: "#FFE44D", lineHeight: 1.05, textShadow: "6px 6px 0 #181026", marginTop: 8 }}>
                          Suno v6.1
                        </div>
                      </div>
                    </div>

                    {/* 2×2 Tactile Cream Paper Pain-Point Cards */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, marginTop: 18 }}>
                      {cards.map((c, idx) => {
                        const pc = spring({ frame: lf - (26 + idx * 14), fps, config: { damping: 13, stiffness: 160 } });
                        return (
                          <div
                            key={c.tag}
                            style={{
                              background: "#FAF5E8",
                              color: "#181026",
                              border: "4.5px solid #181026",
                              borderRadius: 20,
                              padding: "26px 24px",
                              boxShadow: "10px 10px 0 #181026",
                              transform: `rotate(${c.rot * 0.4}deg) scale(${0.86 + 0.14 * pc})`,
                              opacity: pc,
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <span style={{ fontSize: 24, fontWeight: 800, color: "#6B5A7E" }}>{c.tag}</span>
                              <span style={{ fontSize: 28, fontWeight: 900, color: "#E11D48" }}>✕</span>
                            </div>
                            <div style={{ fontSize: 38, fontWeight: 900, marginTop: 10 }}>{c.val}</div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Slamming Hot-Pink Paywall Banner */}
                    {lf >= Math.round(2.8 * fps) && (
                      <div
                        style={{
                          padding: "26px 34px",
                          background: "#FF477E",
                          border: "5px solid #181026",
                          borderRadius: 20,
                          boxShadow: "12px 12px 0 #FFE44D",
                          textAlign: "center",
                          transform: `rotate(-1.5deg) scale(${interpolate(pPay, [0, 1], [1.28, 1])})`,
                          opacity: pPay,
                        }}
                      >
                        <div style={{ fontSize: 46, fontWeight: 900, color: "#FFF", letterSpacing: 2 }}>
                          免费用不上 · 直接锁美元付费墙
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </AbsoluteFill>
          )}

          {/* ---------- SEG 1: REAL LIVE h.51melo.com DAILY 50 CREDITS + ¥58 (Warm Cream Print) ---------- */}
          {isSeg1 && (
            <AbsoluteFill style={{ background: "#FAF5E8" }}>
              {/* Subtle notebook dot grid */}
              <svg width={1080} height={1076} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
                <defs>
                  <pattern id="creamDots" width="32" height="32" patternUnits="userSpaceOnUse">
                    <circle cx="16" cy="16" r="1.8" fill="#B8A98F" />
                  </pattern>
                </defs>
                <rect width="1080" height="1076" fill="url(#creamDots)" />
              </svg>

              {(() => {
                const lf = frame - tl.f1;
                const pPhone = spring({ frame: lf, fps, config: { damping: 14, stiffness: 130 } });
                const p50 = spring({ frame: lf - Math.round(2.4 * fps), fps, config: { damping: 13 } });
                const p58 = spring({ frame: lf - Math.round(4.8 * fps), fps, config: { damping: 11, stiffness: 170 } });
                const phoneZoom = interpolate(lf, [0, tl.len1], [1.02, 1.13], { extrapolateRight: "clamp" });

                return (
                  <div style={{ position: "relative", width: "100%", height: "100%", padding: "48px 46px 64px", display: "flex", alignItems: "center", gap: 38 }}>
                    {/* LEFT: 100% REAL LIVE 3x h.51melo.com Daily 50 Credits Popup! */}
                    <div style={{ transform: `translateY(${(1 - pPhone) * 40}px)`, opacity: pPhone }}>
                      <RealLivePhone
                        src="real_ui/real_01_daily_free.png"
                        width={468}
                        height={920}
                        rotate={-2}
                        zoom={phoneZoom}
                        panY={-12}
                        shadowColor="#181026"
                      />
                    </div>

                    {/* RIGHT: High-Contrast Swiss Editorial Callouts */}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 28 }}>
                      <div
                        style={{
                          padding: "24px 26px",
                          background: "#FFFFFF",
                          border: "4.5px solid #181026",
                          borderRadius: 22,
                          boxShadow: "10px 10px 0 #181026",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                          <Img src={staticFile("brand/logo-melo.png")} style={{ width: 58, height: 58, borderRadius: 14 }} />
                          <div style={{ fontSize: 42, fontWeight: 900, color: "#181026" }}>MELO 音乐</div>
                        </div>
                        <div
                          style={{
                            marginTop: 14,
                            display: "inline-block",
                            padding: "8px 16px",
                            background: "#22C55E",
                            color: "#FFF",
                            border: "3px solid #181026",
                            borderRadius: 10,
                            fontSize: 26,
                            fontWeight: 900,
                          }}
                        >
                          微信小程序直开
                        </div>
                        <div style={{ fontSize: 25, fontWeight: 700, color: "#4B4453", marginTop: 12, lineHeight: 1.4 }}>
                          App / PC 端全端一致
                          <br />
                          国内直连不卡顿
                        </div>
                      </div>

                      {/* Real 50 Credits Callout */}
                      <div
                        style={{
                          padding: "24px 26px",
                          background: "#FFE44D",
                          border: "4.5px solid #181026",
                          borderRadius: 22,
                          boxShadow: "10px 10px 0 #181026",
                          transform: `rotate(1.5deg) scale(${0.9 + 0.1 * p50})`,
                          opacity: p50,
                        }}
                      >
                        <div style={{ fontSize: 24, fontWeight: 800, color: "#181026" }}>打开实拍 · 每日零点重置</div>
                        <div style={{ fontSize: 58, fontWeight: 900, color: "#181026", lineHeight: 1.1, marginTop: 6 }}>
                          白送 50 积分
                        </div>
                        <div style={{ fontSize: 23, fontWeight: 700, color: "#3F3728", marginTop: 6 }}>
                          不做任务直接领，零成本先玩
                        </div>
                      </div>

                      {/* ¥58 Price Bomb */}
                      <div
                        style={{
                          padding: "26px 26px",
                          background: "#FF477E",
                          color: "#FFF",
                          border: "4.5px solid #181026",
                          borderRadius: 22,
                          boxShadow: "10px 10px 0 #181026",
                          transform: `rotate(-2deg) scale(${0.86 + 0.14 * p58})`,
                          opacity: p58,
                        }}
                      >
                        <div style={{ fontSize: 24, fontWeight: 800, color: "#FFE44D" }}>国内正式会员月卡</div>
                        <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1.05, marginTop: 4 }}>
                          ¥58<span style={{ fontSize: 30 }}>/月</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </AbsoluteFill>
          )}

          {/* ---------- SEG 2: REAL LIVE h.51melo.com COMPOSER + 12 STEMS + 8 MIN (Fresh Mint-Teal Pop) ---------- */}
          {isSeg2 && (
            <AbsoluteFill>
              <PopSunburst bg="#0E9F8B" ray="#16BCA5" frame={frame} />
              {(() => {
                const lf = frame - tl.f2;
                const pPhone = spring({ frame: lf, fps, config: { damping: 14 } });
                const zoom = interpolate(lf, [0, tl.len2], [1.0, 1.14], { extrapolateRight: "clamp" });
                const panY = interpolate(lf, [0, tl.len2], [0, -48], { extrapolateRight: "clamp" });
                const specs = [
                  { k: "多模态入口", v: "一句话 / 照片 / 哼唱", bg: "#FAF5E8" },
                  { k: "专业工程交付", v: "最高 12 分轨 WAV + MIDI", bg: "#FFE44D" },
                  { k: "完整大歌结构", v: "最长 8 分钟 · 多轮局部改", bg: "#FFFFFF" },
                ];

                return (
                  <div style={{ position: "relative", width: "100%", height: "100%", padding: "48px 46px 64px", display: "flex", alignItems: "center", gap: 38 }}>
                    {/* LEFT: 100% REAL LIVE 3x h.51melo.com Composer Screen! */}
                    <div style={{ position: "relative", transform: `translateY(${(1 - pPhone) * 34}px)`, opacity: pPhone }}>
                      <RealLivePhone
                        src="real_ui/real_02_composer.png"
                        width={468}
                        height={920}
                        rotate={1.8}
                        zoom={zoom}
                        panY={panY}
                        shadowColor="#102A26"
                      />
                      {/* Clean editorial focus tag pointing to real multimodal bar */}
                      <div
                        style={{
                          position: "absolute",
                          left: 28,
                          bottom: 245,
                          padding: "8px 18px",
                          background: "#FFE44D",
                          color: "#181026",
                          border: "3.5px solid #181026",
                          borderRadius: 12,
                          fontSize: 22,
                          fontWeight: 900,
                          boxShadow: "6px 6px 0 #181026",
                          transform: "rotate(-3deg)",
                        }}
                      >
                        线上真实创作界面 ↗
                      </div>
                    </div>

                    {/* RIGHT: 3 Crisp Editorial Spec Cards */}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
                      {specs.map((sp, i) => {
                        const ps = spring({ frame: lf - (10 + i * 20), fps, config: { damping: 13 } });
                        return (
                          <div
                            key={sp.k}
                            style={{
                              padding: "28px 26px",
                              background: sp.bg,
                              color: "#181026",
                              border: "4.5px solid #181026",
                              borderRadius: 22,
                              boxShadow: "10px 10px 0 #181026",
                              transform: `translateX(${(1 - ps) * 40}px)`,
                              opacity: ps,
                            }}
                          >
                            <div style={{ fontSize: 23, fontWeight: 800, color: "#0F766E" }}>{sp.k}</div>
                            <div style={{ fontSize: 38, fontWeight: 900, marginTop: 8, lineHeight: 1.25 }}>{sp.v}</div>
                          </div>
                        );
                      })}
                      <div
                        style={{
                          padding: "18px 24px",
                          background: "#181026",
                          color: "#FFE44D",
                          borderRadius: 18,
                          fontSize: 28,
                          fontWeight: 900,
                          textAlign: "center",
                        }}
                      >
                        ▶ 马上听一耳朵真实原声
                      </div>
                    </div>
                  </div>
                );
              })()}
            </AbsoluteFill>
          )}

          {/* ---------- SEG 3: REAL LIVE DISCOVER FEED + DIALECTS + COMMERCIAL RELEASE (Warm Butter Yellow) ---------- */}
          {isSeg3 && (
            <AbsoluteFill>
              <PopSunburst bg="#FFD84D" ray="#FFE885" frame={frame} />
              {(() => {
                const lf = frame - tl.f3;
                const pPhone = spring({ frame: lf, fps, config: { damping: 14 } });
                const pCta = spring({ frame: lf - Math.round(4.2 * fps), fps, config: { damping: 12 } });
                const panY = interpolate(lf, [0, tl.len3], [0, -56], { extrapolateRight: "clamp" });

                return (
                  <div style={{ position: "relative", width: "100%", height: "100%", padding: "48px 46px 64px", display: "flex", alignItems: "center", gap: 38 }}>
                    {/* LEFT: 100% REAL LIVE 3x h.51melo.com Community Discover Feed! */}
                    <div style={{ transform: `translateY(${(1 - pPhone) * 32}px)`, opacity: pPhone }}>
                      <RealLivePhone
                        src="real_ui/real_03_discover.png"
                        width={468}
                        height={920}
                        rotate={-1.8}
                        zoom={1.04}
                        panY={panY}
                        shadowColor="#181026"
                      />
                    </div>

                    {/* RIGHT: Folk/Dialects + Commercial Copyright + Clean Search CTA */}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
                      <div
                        style={{
                          padding: "26px 26px",
                          background: "#FAF5E8",
                          color: "#181026",
                          border: "4.5px solid #181026",
                          borderRadius: 22,
                          boxShadow: "10px 10px 0 #181026",
                        }}
                      >
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#E11D48" }}>国风民乐 × 全语种方言</div>
                        <div style={{ fontSize: 36, fontWeight: 900, marginTop: 8, lineHeight: 1.3 }}>
                          二胡 / 古筝 / 琵琶 / 唢呐
                        </div>
                        <div style={{ fontSize: 25, fontWeight: 700, color: "#4B4453", marginTop: 8 }}>
                          21 语种 · 粤 / 闽 / 藏 / 蒙自然唱
                        </div>
                      </div>

                      <div
                        style={{
                          padding: "26px 26px",
                          background: "#FFFFFF",
                          color: "#181026",
                          border: "4.5px solid #181026",
                          borderRadius: 22,
                          boxShadow: "10px 10px 0 #181026",
                        }}
                      >
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#0F766E" }}>纯国产合规 · 会员完整版权</div>
                        <div style={{ fontSize: 34, fontWeight: 900, marginTop: 8, lineHeight: 1.35 }}>
                          直发 QQ 音乐 / 网易云 / 汽水
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: "#4B4453", marginTop: 6 }}>
                          抖音 · B 站 · 小红书 · 视频号放心商用
                        </div>
                      </div>

                      {/* Clean Official Search Card */}
                      <div
                        style={{
                          padding: "26px 26px",
                          background: "#181026",
                          color: "#FFF",
                          border: "4.5px solid #181026",
                          borderRadius: 22,
                          boxShadow: "10px 10px 0 #FF477E",
                          transform: `scale(${0.92 + 0.08 * pCta})`,
                          opacity: pCta,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                          <Img src={staticFile("brand/logo-melo.png")} style={{ width: 64, height: 64, borderRadius: 16 }} />
                          <div>
                            <div style={{ fontSize: 22, color: "#FFE44D", fontWeight: 800 }}>微信搜索小程序</div>
                            <div style={{ fontSize: 40, fontWeight: 900 }}>MELO 音乐</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </AbsoluteFill>
          )}
        </div>
      )}

      {/* ================= CUTE DIE-CUT WHITE-STROKE PRESENTER POP-OUT REACTION ================= */}
      {showPopOut && (
        <div
          style={{
            position: "absolute",
            right: 26,
            top: 520,
            width: 340,
            height: 280,
            zIndex: 45,
            pointerEvents: "none",
            transform: `scale(${interpolate(pPopOut, [0, 1], [0.5, 1])}) rotate(-4deg)`,
            opacity: pPopOut,
          }}
        >
          <Img
            src={staticFile(`h3/${episode.id}/presenter_cutout.png`)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              filter:
                "drop-shadow(5px 0 0 #FFF) drop-shadow(-5px 0 0 #FFF) drop-shadow(0 5px 0 #FFF) drop-shadow(0 -5px 0 #FFF) drop-shadow(0 14px 24px rgba(0,0,0,0.45))",
            }}
          />
        </div>
      )}

      {/* ================= SEAM-BRIDGING CRISP SINGLE-LINE CAPTION BAR (Exactly like reference 1:03–2:11!) ================= */}
      {!isBridge && subLines.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: 704,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "center",
            zIndex: 40,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "rgba(20, 13, 34, 0.90)",
              border: "3px solid #FFE44D",
              borderRadius: 16,
              padding: "10px 26px",
              boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
              textAlign: "center",
            }}
          >
            {subLines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.32,
                  letterSpacing: 0.6,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= FULL-SCREEN REAL MELO STUDIO BRIDGE (Authentic 51melo.com Midnight Vinyl!) ================= */}
      {isBridge && (
        <AbsoluteFill style={{ background: "#050506", color: "#F3F2EE", overflow: "hidden" }}>
          {(() => {
            const lf = frame - tl.fBridge;
            const pIn = spring({ frame: lf, fps, config: { damping: 15, stiffness: 110 } });
            const vinylSlide = interpolate(pIn, [0, 1], [60, 210]);
            const vinylRot = (lf * 3.2) % 360;
            const lightAngle = 22 + Math.sin(lf * 0.09) * 14;

            return (
              <>
                {/* Authentic MELO Official Single Breathing OKLCH Mood Glow */}
                <div
                  style={{
                    position: "absolute",
                    left: -180,
                    top: 120,
                    width: 1440,
                    height: 1440,
                    borderRadius: "50%",
                    background: "radial-gradient(closest-side, rgba(182, 135, 255, 0.28), rgba(245, 158, 11, 0.12) 48%, transparent 72%)",
                    filter: "blur(55px)",
                  }}
                />
                {/* Authentic MELO Film Grain */}
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "overlay" }}>
                  <filter id="meloGrain">
                    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
                  </filter>
                  <rect width="1080" height="1920" filter="url(#meloGrain)" />
                </svg>

                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "120px 72px",
                    gap: 54,
                    opacity: pIn,
                  }}
                >
                  {/* Official Minimal Eyebrow */}
                  <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 700, color: "#D4B8FF", letterSpacing: 2 }}>
                    <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#C9A7FF", boxShadow: "0 0 0 8px rgba(201,167,255,0.22)" }} />
                    MELO 真实成品直出 · 无后期修音
                  </div>

                  {/* Official 33-RPM Sliding Grooved Vinyl Sleeve */}
                  <div style={{ position: "relative", width: 760, height: 520, display: "flex", alignItems: "center" }}>
                    {/* Realistic Grooved Vinyl sliding out to right */}
                    <div
                      style={{
                        position: "absolute",
                        left: 110 + vinylSlide,
                        top: 30,
                        width: 460,
                        height: 460,
                        borderRadius: "50%",
                        background:
                          "repeating-radial-gradient(circle closest-side, #0b0b0d 0, #0b0b0d 2.4px, #15151a 3.4px, #0b0b0d 4.6px)",
                        boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.12), 0 36px 80px rgba(0,0,0,0.9)",
                        transform: `rotate(${vinylRot}deg)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {/* Specular Light Reflection */}
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: "50%",
                          background: `conic-gradient(from ${lightAngle}deg, transparent 0deg, rgba(255,255,255,0.13) 45deg, transparent 90deg, transparent 180deg, rgba(255,255,255,0.07) 225deg, transparent 270deg)`,
                        }}
                      />
                      <Img
                        src={staticFile("brand/cover-shanhai.jpg")}
                        style={{ width: 170, height: 170, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.18)" }}
                      />
                    </div>

                    {/* Front Album Sleeve */}
                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        width: 490,
                        height: 490,
                        borderRadius: 30,
                        overflow: "hidden",
                        boxShadow: "0 44px 100px rgba(0,0,0,0.85), 18px 0 36px rgba(0,0,0,0.7)",
                        border: "1.5px solid rgba(255,255,255,0.12)",
                      }}
                    >
                      <Img src={staticFile("brand/cover-shanhai.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  </div>

                  {/* Minimal Editorial Song Title & Live Lyrics */}
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: 4, color: "#FFF" }}>山海之间</div>
                    <div style={{ fontSize: 34, color: "rgba(243,242,238,0.72)", marginTop: 14, letterSpacing: 3 }}>
                      “山在身后，海在眼前 · 两种乡愁住进同一片天”
                    </div>
                  </div>

                  {/* Delicate Live Audio Spectrum */}
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 9, height: 76 }}>
                    {Array.from({ length: 30 }).map((_, i) => (
                      <div
                        key={i}
                        style={{
                          width: 9,
                          height: 12 + Math.abs(Math.sin(lf * 0.36 + i * 0.45)) * 60,
                          borderRadius: 5,
                          background: "linear-gradient(180deg, #FFE44D, #C9A7FF)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= AUDIO ARCHITECTURE ================= */}
      {/* Upbeat Warm Neo-Soul Pop-Editorial BGM (ducked gently under H3 presenter voice, muted during 《山海》 bridge) */}
      <Audio src={staticFile("sfx/pop_editorial_bgm.wav")} loop volume={bgmVolume} />

      {/* Crisp Tactile Pop SFX on Segment Transitions */}
      <Sequence from={tl.f1} durationInFrames={14}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={tl.f2} durationInFrames={14}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={tl.f3} durationInFrames={14}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.38} />
      </Sequence>

      {/* Full-Screen Bridge Real MELO 《山海》 Chorus Audio (0:53.5+) */}
      <Sequence from={tl.fBridge} durationInFrames={tl.lenBridge}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(53.5 * fps)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 8], [0, 0.94], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [tl.lenBridge - 10, tl.lenBridge], [0.94, 0], { extrapolateLeft: "clamp" });
            return Math.min(fadeIn, fadeOut);
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
