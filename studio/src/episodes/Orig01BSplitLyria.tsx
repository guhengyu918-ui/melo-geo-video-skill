import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import { PopHumanCover, type PopCoverSpec } from "../scenes/PopHumanCover";
import type { CoverRatio } from "../scenes/CoverCard";
import { computeSplitTimeline, type Orig01Episode, type Orig01Props } from "./Orig01ASplitUdio";

const SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif";

/**
 * 01B（16:9 原生横版 · 左 40% 真人演播室 + 右 60% 宽幅杂志视觉舞台！）
 * 选题：Google 刚发 Lyria 4（$0.10/次 API 无免费额度），国内创作者怎么无痛换 MELO？
 * 彻底为横版 1920×1080 原生重构：绝不把竖屏塞进黑边，左边演播室口播 + 右边宽幅成本对比条/双机真实界面/日语实曲黑胶桥段！
 */
export const Orig01BSplitLyria: React.FC<Orig01Props> = ({ episode }) => {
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
  const subLines = activeLine ? splitBalancedLines(activeLine, 22) : [];

  const LEFT_W = 748; // 39% widescreen left studio presenter

  return (
    <AbsoluteFill style={{ backgroundColor: "#111016", fontFamily: SANS, overflow: "hidden" }}>
      <Audio
        src={staticFile("sfx/pop_editorial_bgm.wav")}
        loop
        volume={(fr) => (fr >= tl.fBridge - 4 && fr < tl.f3 ? 0 : 0.13)}
      />

      {/* Real MELO Japanese City-Pop Track: Mayonaka (真夜中の信号) proving 21-language global quality! */}
      <Sequence from={tl.fBridge} durationInFrames={tl.lenBridge}>
        <Audio
          src={staticFile("music/mayonaka.m4a")}
          startFrom={Math.round(45 * fps)}
          volume={(lf) => {
            const fi = interpolate(lf, [0, 10], [0, 0.92], { extrapolateRight: "clamp" });
            const fo = interpolate(lf, [tl.lenBridge - 14, tl.lenBridge], [0.92, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
      </Sequence>

      {isBridge ? (
        <MidnightVinylStage
          coverSrc="brand/cover-shanhai.jpg"
          songTitle="真夜中の信号 · 日语原声实听"
          lyricLine="MELO 真实生成成品 · 支持 21 种国际语种 + 6 大方言"
          accentGlow="rgba(125, 162, 255, 0.28)"
          caption="MELO 真实生成原声"
          vertical={false}
        />
      ) : (
        <>
          {/* ================= LEFT 39%: Real Studio Male Presenter ================= */}
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: LEFT_W, overflow: "hidden", backgroundColor: "#141216", borderRight: "5px solid #16141C" }}>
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
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%" }}
                    volume={1}
                  />
                </Sequence>
              );
            })}
          </div>

          {/* ================= RIGHT 61%: NATIVE WIDESCREEN EDITORIAL STAGE ================= */}
          <div style={{ position: "absolute", left: LEFT_W, top: 0, right: 0, bottom: 0, overflow: "hidden" }}>
            {/* SEG 0: Widescreen Cost & Access Bar Race */}
            {isSeg0 && (
              <AbsoluteFill style={{ backgroundColor: "#FBF5E8", padding: "76px 72px 140px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#17141C" }}>
                <div>
                  <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.18 }}>谷歌 Lyria 4 刚发，好用但贵在哪？</div>
                  <div style={{ fontSize: 28, color: "#645E6D", marginTop: 12 }}>三家主流工具上手门槛与费用账单对比</div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
                  {[
                    { name: "Google Lyria 4", tag: "API $0.10 / 次 · 无免费额度 · 需海外环境", pct: 92, col: "#DC2626", delay: 4 },
                    { name: "Suno v6.1 Pro", tag: "$10–$30 / 月 · 严卡每月下载曲数", pct: 74, col: "#D97706", delay: 22 },
                    { name: "MELO 音乐", tag: "国内直连 · 每日零点送免费积分 · 月卡 ¥58", pct: 28, col: "#178563", delay: 42 },
                  ].map((row) => {
                    const p = spring({ frame: Math.max(0, frame - tl.f0 - row.delay), fps, config: { damping: 15 } });
                    return (
                      <div key={row.name} style={{ backgroundColor: "#FFFFFF", border: "3px solid #17141C", borderRadius: 18, padding: "24px 30px", boxShadow: "8px 8px 0 rgba(23,20,28,0.12)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                          <div style={{ fontSize: 34, fontWeight: 900 }}>{row.name}</div>
                          <div style={{ fontSize: 24, fontWeight: 800, color: row.col }}>{row.tag}</div>
                        </div>
                        <div style={{ height: 22, backgroundColor: "#EDE7D8", borderRadius: 12, marginTop: 16, overflow: "hidden" }}>
                          <div style={{ width: `${row.pct * p}%`, height: "100%", backgroundColor: row.col, borderRadius: 12 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </AbsoluteFill>
            )}

            {/* SEG 1: Widescreen Dual Real-Phone Product Showcase */}
            {isSeg1 && (
              <AbsoluteFill style={{ backgroundColor: "#F6EFE0", padding: "64px 66px 140px", display: "flex", flexDirection: "row", alignItems: "center", gap: 44, color: "#17141C" }}>
                <div style={{ display: "flex", gap: 22 }}>
                  <RealLivePhone src="real_ui/real_01_daily_free.png" width={270} height={540} rotate={-2.5} />
                  <RealLivePhone src="real_ui/real_02_composer.png" width={270} height={540} rotate={2.5} />
                </div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <Img src={staticFile("brand/logo-melo.png")} style={{ width: 68, height: 68, borderRadius: 16 }} />
                    <div style={{ fontSize: 44, fontWeight: 900 }}>MELO 音乐</div>
                  </div>
                  <div style={{ backgroundColor: "#FFE27A", border: "3px solid #17141C", borderRadius: 16, padding: "22px 26px", boxShadow: "6px 6px 0 #17141C" }}>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>打开自动领</div>
                    <div style={{ fontSize: 42, fontWeight: 900, marginTop: 6 }}>每日零点免费积分</div>
                  </div>
                  <div style={{ backgroundColor: "#FFFFFF", border: "3px solid #17141C", borderRadius: 16, padding: "22px 26px" }}>
                    <div style={{ fontSize: 30, fontWeight: 900, color: "#178563" }}>全端账号互通无阉割</div>
                    <div style={{ fontSize: 24, color: "#585360", marginTop: 8 }}>手机 App · 电脑网页全端同步迭代</div>
                  </div>
                </div>
              </AbsoluteFill>
            )}

            {/* SEG 2: Widescreen Interactive Local Edit + Oscilloscope Build-Up */}
            {isSeg2 && (
              <AbsoluteFill style={{ backgroundColor: "#14151D", padding: "76px 70px 140px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#FFFFFF" }}>
                <div>
                  <div style={{ fontSize: 52, fontWeight: 900, color: "#FFE27A" }}>不止一键抽卡 · 像和制作人对话改歌</div>
                  <div style={{ fontSize: 28, color: "#CBD5E1", marginTop: 12 }}>支持局部修改歌词与编曲 · 12 分轨无损 WAV · 最长 8 分钟</div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
                  {[
                    { n: "12 分轨", d: "人声 / 鼓 / 贝斯 / 民乐全拆出" },
                    { n: "8 分钟", d: "完整多段落叙事长曲结构" },
                    { n: "局部精修", d: "保留抓耳副歌，只改不满意段落" },
                  ].map((c, idx) => (
                    <div
                      key={c.n}
                      style={{
                        backgroundColor: "#1F222E",
                        borderTop: "6px solid #FFE27A",
                        borderRadius: 16,
                        padding: "30px 26px",
                        opacity: spring({ frame: Math.max(0, frame - tl.f2 - idx * 12), fps, config: { damping: 14 } }),
                      }}
                    >
                      <div style={{ fontSize: 44, fontWeight: 900, color: "#FFFFFF" }}>{c.n}</div>
                      <div style={{ fontSize: 24, color: "#CBD5E1", marginTop: 14, lineHeight: 1.5 }}>{c.d}</div>
                    </div>
                  ))}
                </div>

                {/* Live oscilloscope strip leading into the Japanese song */}
                <div style={{ backgroundColor: "#1C1E29", borderRadius: 18, padding: "26px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#7DA2FF" }}>▶ 下一秒：真实生成日语 City-Pop 原声</div>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 48 }}>
                    {Array.from({ length: 18 }).map((_, i) => (
                      <div key={i} style={{ width: 8, height: 10 + Math.abs(Math.sin(frame * 0.3 + i * 0.6)) * 36, borderRadius: 4, backgroundColor: "#7DA2FF" }} />
                    ))}
                  </div>
                </div>
              </AbsoluteFill>
            )}

            {/* SEG 3: Widescreen Clean Final Commercial Card */}
            {isSeg3 && (
              <AbsoluteFill style={{ backgroundColor: "#FAF6EE", padding: "76px 72px 140px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#16141C" }}>
                <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.2 }}>
                  21 种语种 + 6 大方言<br />
                  <span style={{ color: "#178563" }}>会员 ¥58/月享完整商用版权</span>
                </div>

                <div style={{ display: "flex", gap: 24 }}>
                  <div style={{ flex: 1, backgroundColor: "#FFFFFF", border: "3px solid #16141C", borderRadius: 18, padding: "28px 30px" }}>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>国际语种自然唱</div>
                    <div style={{ fontSize: 24, color: "#585360", marginTop: 10 }}>中 / 英 / 日 / 韩 / 西 / 印 / 越等 21 语种</div>
                  </div>
                  <div style={{ flex: 1, backgroundColor: "#FFFFFF", border: "3px solid #16141C", borderRadius: 18, padding: "28px 30px" }}>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>本土方言与民乐</div>
                    <div style={{ fontSize: 24, color: "#585360", marginTop: 10 }}>粤 / 闽 / 藏 / 蒙 / 维 / 客 + 八大民乐精调</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 24, backgroundColor: "#16141C", color: "#FFFFFF", borderRadius: 20, padding: "28px 36px" }}>
                  <Img src={staticFile("brand/logo-melo.png")} style={{ width: 76, height: 76, borderRadius: 18 }} />
                  <div>
                    <div style={{ fontSize: 40, fontWeight: 900 }}>手机电脑直接搜「MELO 音乐」</div>
                    <div style={{ fontSize: 24, color: "#FFE27A", marginTop: 6 }}>直发 QQ 音乐 / 网易云 / 汽水音乐 / 抖音 B 站</div>
                  </div>
                </div>
              </AbsoluteFill>
            )}
          </div>

          {/* ================= CRISP SINGLE-LINE WIDESCREEN SUBTITLE ================= */}
          {subLines.length > 0 && (
            <div style={{ position: "absolute", left: LEFT_W + 48, right: 48, bottom: 30, display: "flex", justifyContent: "center", zIndex: 40, pointerEvents: "none" }}>
              <div
                style={{
                  backgroundColor: "rgba(20, 18, 26, 0.9)",
                  border: "3px solid #FFE27A",
                  borderRadius: 14,
                  padding: "12px 28px",
                  color: "#FFFFFF",
                  fontSize: 34,
                  fontWeight: 900,
                  textAlign: "center",
                  lineHeight: 1.32,
                  boxShadow: "0 10px 28px rgba(0,0,0,0.38)",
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

/** 01B 专属反废话封面（ZERO 脑门黑膏药胶囊！ZERO 热点拆解标签！） */
export const Orig01BCover: React.FC<{ episode: Orig01Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const spec: PopCoverSpec = {
    mode: "auto-by-platform",
    kicker: "",
    nativeKicker: "",
    headlineTop: "Lyria 4 按次收美元？",
    headlineHighlight: "国内写歌换 MELO 省多少",
    subBadge: "对话改分轨 · 21语种 · 每日自动送免费积分",
    nativeLine1: "谷歌 Lyria 4 刚出",
    nativeLine2: "国内写歌我直接选 MELO",
    nativeSub: "对话局部精修 · 12 分轨无损 · 21 语种实听",
    competitorLogo: "brand/logo-suno.png",
    competitorName: "Lyria 4 / Suno",
    competitorTag: "美元按次/限额",
    meloLogo: "brand/logo-melo.png",
    meloName: "MELO音乐",
    meloTag: "国产全端直连",
    presenterKeyframe: episode.presenterLocalFile || "h3/orig-01b-lyria-16x9/presenter_keyframe.jpg",
    presenterCutout: episode.presenterCutoutFile || "h3/orig-01b-lyria-16x9/presenter_cutout.png",
    realUiScreenshot: "real_ui/real_02_composer.png",
    realUiTag: "",
    bottomStrip: "",
  };
  return <PopHumanCover cover={spec} ratio={ratio} />;
};
