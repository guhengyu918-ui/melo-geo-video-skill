import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import { PopHumanCover, type PopCoverSpec } from "../scenes/PopHumanCover";
import type { CoverRatio } from "../scenes/CoverCard";

export interface SplitTimedSub {
  startRatio: number;
  endRatio: number;
  text: string;
}

export interface SplitClip {
  id: string;
  duration: number;
  spokenLine: string;
  subtitles?: SplitTimedSub[];
  localFile?: string;
  actualDurationSec?: number;
}

export interface Orig01Episode {
  id: string;
  presenterLocalFile?: string;
  presenterCutoutFile?: string;
  clips: SplitClip[];
}

export type Orig01Props = { [key: string]: unknown; episode: Orig01Episode };

const BRIDGE_SEC = 4.6;
const SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif";
const SERIF = "'Songti SC', 'Noto Serif SC', Georgia, serif";

export function computeSplitTimeline(episode: Orig01Episode, fps = 24) {
  const clips = episode.clips || [];
  const d = (i: number) => Math.round((clips[i]?.actualDurationSec || clips[i]?.duration || 6) * fps);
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
  return { f0, len0, f1, len1, f2, len2, fBridge, lenBridge, f3, len3, totalFrames: f3 + len3 };
}

/**
 * 01A（9:16 原生竖版 · 上下分屏 42%/58% · 100% 原创平面分镜）
 * 选题：Udio 关了本地下载 + Suno 卡死月下载额度，国内创作者换 MELO 导 12 分轨无损
 * 彻底零复用旧样片：头版撕纸快报 -> 6轨彩色 DAW 分轨动画 -> 真实 h.51melo.com 微距 -> Ca Phe 黑胶桥段 -> 极简黑白商用卡
 */
export const Orig01ASplitUdio: React.FC<Orig01Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeSplitTimeline(episode, fps);
  const clips = episode.clips;

  const isSeg0 = frame >= tl.f0 && frame < tl.f1;
  const isSeg1 = frame >= tl.f1 && frame < tl.f2;
  const isSeg2 = frame >= tl.f2 && frame < tl.fBridge;
  const isBridge = frame >= tl.fBridge && frame < tl.f3;
  const isSeg3 = frame >= tl.f3;

  const getSub = (idx: number, st: number, len: number) => {
    const clip = clips[idx];
    if (!clip) return "";
    const ratio = (frame - st) / Math.max(1, len);
    if (clip.subtitles?.length) {
      const hit = clip.subtitles.find((s) => ratio >= s.startRatio && ratio < s.endRatio);
      return hit ? hit.text : clip.subtitles[clip.subtitles.length - 1].text;
    }
    return clip.spokenLine;
  };

  const activeLine = isSeg0
    ? getSub(0, tl.f0, tl.len0)
    : isSeg1
      ? getSub(1, tl.f1, tl.len1)
      : isSeg2
        ? getSub(2, tl.f2, tl.len2)
        : isSeg3
          ? getSub(3, tl.f3, tl.len3)
          : "";
  const subLines = activeLine ? splitBalancedLines(activeLine, 17) : [];

  const TOP_H = 806; // 42% presenter window

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0D12", fontFamily: SANS, overflow: "hidden" }}>
      {/* Light Neo-Soul editorial BGM tucked quietly under speech */}
      <Audio
        src={staticFile("sfx/pop_editorial_bgm.wav")}
        loop
        volume={(fr) => (fr >= tl.fBridge - 4 && fr < tl.f3 ? 0 : 0.14)}
      />

      {/* Real MELO song highlight: Ca Phe (warm indie lo-fi acoustic vibe!) */}
      <Sequence from={tl.fBridge} durationInFrames={tl.lenBridge}>
        <Audio
          src={staticFile("music/ca-phe.m4a")}
          startFrom={Math.round(42 * fps)}
          volume={(lf) => {
            const fi = interpolate(lf, [0, 10], [0, 0.92], { extrapolateRight: "clamp" });
            const fo = interpolate(lf, [tl.lenBridge - 14, tl.lenBridge], [0.92, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
      </Sequence>

      {/* ================= FULL-SCREEN BRIDGE: Midnight Reflective 33-RPM Vinyl ================= */}
      {isBridge ? (
        <MidnightVinylStage
          coverSrc="brand/cover-save-the-seat.jpg"
          songTitle="Cà Phê · 原声实听"
          lyricLine="MELO 真实生成成品 · 12 分轨无损 WAV 可直出"
          accentGlow="rgba(255, 176, 98, 0.28)"
          caption="MELO 真实原声"
          vertical
        />
      ) : (
        <>
          {/* ================= TOP 42%: Real Human Presenter (H3 Lip-Synced) ================= */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: TOP_H, overflow: "hidden", backgroundColor: "#181512" }}>
            {[
              { idx: 0, from: tl.f0, dur: tl.len0 },
              { idx: 1, from: tl.f1, dur: tl.len1 },
              { idx: 2, from: tl.f2, dur: tl.len2 },
              { idx: 3, from: tl.f3, dur: tl.len3 },
            ].map((s) => {
              const clip = clips[s.idx];
              if (!clip?.localFile) return null;
              return (
                <Sequence key={clip.id} from={s.from} durationInFrames={s.dur}>
                  <OffthreadVideo
                    src={staticFile(clip.localFile)}
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 24%" }}
                    volume={1}
                  />
                </Sequence>
              );
            })}
            {/* Subtle bottom seam feather */}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: "linear-gradient(180deg, transparent, rgba(14,13,18,0.55))" }} />
          </div>

          {/* ================= BOTTOM 58%: 100% ORIGINAL EDITORIAL STAGE ================= */}
          <div style={{ position: "absolute", top: TOP_H, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
            {/* SEG 0: Printed Front-Page Breaking Tabloid Newspaper (ZERO rotated sticky notes!) */}
            {isSeg0 && (
              <AbsoluteFill style={{ backgroundColor: "#EFE7D6", padding: "92px 54px 120px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#171412" }}>
                {/* Newspaper Masthead */}
                <div style={{ borderTop: "6px solid #171412", borderBottom: "3px solid #171412", padding: "16px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <div style={{ fontFamily: SERIF, fontSize: 44, fontWeight: 900, letterSpacing: "0.08em" }}>音乐制作早报</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: "#6A5F54" }}>NO. 1216 · 海外工具政策速览</div>
                </div>

                {/* Two crisp newspaper columns with red editorial circle highlights */}
                <div style={{ display: "flex", flexDirection: "column", gap: 30, marginTop: 18 }}>
                  <div
                    style={{
                      backgroundColor: "#FBF8F1",
                      border: "3px solid #171412",
                      padding: "30px 34px",
                      boxShadow: "8px 8px 0 #171412",
                      opacity: spring({ frame: Math.max(0, frame - tl.f0 - 4), fps, config: { damping: 14 } }),
                    }}
                  >
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#C9332B" }}>头条 01 · Udio 收紧导出</div>
                    <div style={{ fontFamily: SERIF, fontSize: 44, fontWeight: 900, marginTop: 10, lineHeight: 1.25 }}>
                      关闭音频与分轨本地下载，后期混音直接卡死
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#FBF8F1",
                      border: "3px solid #171412",
                      padding: "30px 34px",
                      boxShadow: "8px 8px 0 #171412",
                      opacity: spring({ frame: Math.max(0, frame - tl.f0 - 46), fps, config: { damping: 14 } }),
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <Img src={staticFile("brand/logo-suno.png")} style={{ width: 52, height: 52, borderRadius: 12 }} />
                      <div style={{ fontSize: 26, fontWeight: 900, color: "#B45309" }}>头条 02 · Suno 限额收紧</div>
                    </div>
                    <div style={{ fontFamily: SERIF, fontSize: 42, fontWeight: 900, marginTop: 12, lineHeight: 1.25 }}>
                      美元订阅按月卡死下载次数，商用绑定下载权限
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "2px solid #171412", paddingTop: 16, fontSize: 26, fontWeight: 800, color: "#C9332B", textAlign: "center" }}>
                  想进剪辑 / 宿主调音轨，国内创作者怎么办？
                </div>
              </AbsoluteFill>
            )}

            {/* SEG 1: Crisp Ivory Studio 12-Stem Animated DAW Timeline */}
            {isSeg1 && (
              <AbsoluteFill style={{ backgroundColor: "#14161D", padding: "118px 52px 124px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#FFFFFF" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <Img src={staticFile("brand/logo-melo.png")} style={{ width: 68, height: 68, borderRadius: 16 }} />
                    <div>
                      <div style={{ fontSize: 38, fontWeight: 900, color: "#FFFFFF" }}>MELO 音乐 · 12 分轨工程直出</div>
                      <div style={{ fontSize: 24, color: "#4ADE80", fontWeight: 700, marginTop: 4 }}>无损 WAV + 多乐器 MIDI 直接进剪辑 / DAW</div>
                    </div>
                  </div>
                </div>

                {/* 6 animated stem tracks with rolling playhead */}
                <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 18 }}>
                  {[
                    { name: "VOCAL 主唱", col: "#F472B6", seed: 1 },
                    { name: "DRUMS 鼓组", col: "#38BDF8", seed: 2 },
                    { name: "BASS 贝斯", col: "#A78BFA", seed: 3 },
                    { name: "GUITAR 吉他", col: "#FACC15", seed: 4 },
                    { name: "GUZHENG 民乐", col: "#FB923C", seed: 5 },
                    { name: "MIDI 乐谱轨", col: "#4ADE80", seed: 6 },
                  ].map((lane, idx) => {
                    const lf = frame - tl.f1;
                    const p = spring({ frame: Math.max(0, lf - idx * 6), fps, config: { damping: 14 } });
                    return (
                      <div
                        key={lane.name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          backgroundColor: "#1E212B",
                          borderRadius: 14,
                          padding: "14px 18px",
                          borderLeft: `8px solid ${lane.col}`,
                          opacity: p,
                          transform: `translateX(${interpolate(p, [0, 1], [64, 0])}px)`,
                        }}
                      >
                        <div style={{ width: 210, fontSize: 24, fontWeight: 800, color: lane.col }}>{lane.name}</div>
                        <div style={{ flex: 1, height: 42, display: "flex", alignItems: "center", gap: 5 }}>
                          {Array.from({ length: 28 }).map((_, b) => (
                            <div
                              key={b}
                              style={{
                                flex: 1,
                                height: 8 + Math.abs(Math.sin((b + lf * 0.18) * 0.6 + lane.seed)) * 30,
                                borderRadius: 3,
                                backgroundColor: lane.col,
                                opacity: 0.85,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {/* Moving playhead line */}
                  <div
                    style={{
                      position: "absolute",
                      top: -10,
                      bottom: -10,
                      left: `${26 + (((frame - tl.f1) * 0.8) % 70)}%`,
                      width: 4,
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 0 14px #FFFFFF",
                    }}
                  />
                </div>

                <div style={{ backgroundColor: "#4ADE80", color: "#0B1116", borderRadius: 14, padding: "18px 26px", fontSize: 30, fontWeight: 900, textAlign: "center" }}>
                  本地直接下载无损分轨 · 彻底告别网页听个响
                </div>
              </AbsoluteFill>
            )}

            {/* SEG 2: Real Live h.51melo.com 300% Macro Spotlight */}
            {isSeg2 && (
              <AbsoluteFill style={{ backgroundColor: "#FBF4E4", padding: "92px 54px 130px", display: "flex", flexDirection: "row", alignItems: "center", gap: 36, color: "#181512" }}>
                <RealLivePhone
                  src="real_ui/real_02_composer.png"
                  width={390}
                  height={790}
                  rotate={-2}
                  zoom={interpolate(frame - tl.f2, [0, tl.len2], [1.0, 1.12], { extrapolateRight: "clamp" })}
                />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
                  <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.2 }}>
                    国内直连<br />全端同步写歌
                  </div>
                  {[
                    { k: "01", v: "丢一句话直接成歌" },
                    { k: "02", v: "传照片自动配曲风" },
                    { k: "03", v: "哼两句顺着旋律编" },
                  ].map((it, i) => (
                    <div
                      key={it.k}
                      style={{
                        backgroundColor: "#FFFFFF",
                        border: "3px solid #181512",
                        borderRadius: 16,
                        padding: "20px 24px",
                        boxShadow: "6px 6px 0 #181512",
                        opacity: spring({ frame: Math.max(0, frame - tl.f2 - i * 14), fps, config: { damping: 14 } }),
                      }}
                    >
                      <div style={{ fontSize: 22, fontWeight: 900, color: "#D94C3D" }}>{it.k}</div>
                      <div style={{ fontSize: 30, fontWeight: 900, marginTop: 4 }}>{it.v}</div>
                    </div>
                  ))}
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#1C8868" }}>▶ 马上切原声试听</div>
                </div>
              </AbsoluteFill>
            )}

            {/* SEG 3: Crisp Monochrome Commercial-Rights Summary Card (Anti-Throttling Safe!) */}
            {isSeg3 && (
              <AbsoluteFill style={{ backgroundColor: "#FAF6EE", padding: "94px 54px 150px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#16141A" }}>
                <div style={{ backgroundColor: "#FFFFFF", border: "3.5px solid #16141A", borderRadius: 22, padding: "34px 36px", boxShadow: "10px 10px 0 #16141A" }}>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#1C8868" }}>纯国产合规 · 会员完整商用版权</div>
                  <div style={{ fontSize: 42, fontWeight: 900, marginTop: 12, lineHeight: 1.28 }}>
                    直接发行 QQ 音乐 / 网易云 / 汽水音乐
                  </div>
                  <div style={{ fontSize: 28, color: "#585360", marginTop: 12 }}>抖音、小红书、B 站配乐放心商用</div>
                </div>

                <div style={{ display: "flex", gap: 24 }}>
                  <div style={{ flex: 1, backgroundColor: "#FFE27A", border: "3.5px solid #16141A", borderRadius: 20, padding: "28px 26px" }}>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>每日零点重置</div>
                    <div style={{ fontSize: 42, fontWeight: 900, marginTop: 8 }}>免费积分</div>
                    <div style={{ fontSize: 24, marginTop: 8 }}>零成本直接体验</div>
                  </div>
                  <div style={{ flex: 1, backgroundColor: "#16141A", color: "#FFFFFF", borderRadius: 20, padding: "28px 26px" }}>
                    <div style={{ fontSize: 24, color: "#FFE27A", fontWeight: 800 }}>正式会员月卡</div>
                    <div style={{ fontSize: 46, fontWeight: 900, marginTop: 8 }}>¥58 / 月</div>
                    <div style={{ fontSize: 24, color: "#CBD5E1", marginTop: 8 }}>完整商用 + 12 分轨</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22, backgroundColor: "#1C8868", color: "#FFFFFF", borderRadius: 20, padding: "26px 32px" }}>
                  <Img src={staticFile("brand/logo-melo.png")} style={{ width: 68, height: 68, borderRadius: 16 }} />
                  <div style={{ fontSize: 38, fontWeight: 900 }}>手机电脑直接搜「MELO 音乐」</div>
                </div>
              </AbsoluteFill>
            )}
          </div>

          {/* ================= CRISP SINGLE-LINE SEAM SUBTITLE ================= */}
          {subLines.length > 0 && (
            <div style={{ position: "absolute", top: TOP_H - 42, left: 42, right: 42, display: "flex", justifyContent: "center", zIndex: 40, pointerEvents: "none" }}>
              <div
                style={{
                  backgroundColor: "#14121A",
                  border: "3.5px solid #FFE27A",
                  borderRadius: 16,
                  padding: "12px 28px",
                  color: "#FFFFFF",
                  fontSize: 38,
                  fontWeight: 900,
                  textAlign: "center",
                  lineHeight: 1.3,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
                }}
              >
                {subLines.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

/** 01A 专属反废话封面（ZERO 脑门黑膏药胶囊！ZERO 热点拆解标签！） */
export const Orig01ACover: React.FC<{ episode: Orig01Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const spec: PopCoverSpec = {
    mode: "auto-by-platform",
    kicker: "",
    nativeKicker: "",
    headlineTop: "Udio 关了本地下载",
    headlineHighlight: "国内写歌直接换 MELO",
    subBadge: "12 分轨无损 WAV + MIDI · 会员完整商用",
    nativeLine1: "Udio 关了本地下载",
    nativeLine2: "国内写歌直接换 MELO",
    nativeSub: "12 分轨无损 WAV · 会员完整商用版权",
    competitorLogo: "brand/logo-suno.png",
    competitorName: "Udio / Suno",
    competitorTag: "限制下载额度",
    meloLogo: "brand/logo-melo.png",
    meloName: "MELO音乐",
    meloTag: "12分轨直出",
    presenterKeyframe: episode.presenterLocalFile || "h3/orig-01a-udio-9x16/presenter_keyframe.jpg",
    presenterCutout: episode.presenterCutoutFile || "h3/orig-01a-udio-9x16/presenter_cutout.png",
    realUiScreenshot: "real_ui/real_02_composer.png",
    realUiTag: "",
    bottomStrip: "",
  };
  return <PopHumanCover cover={spec} ratio={ratio} />;
};
