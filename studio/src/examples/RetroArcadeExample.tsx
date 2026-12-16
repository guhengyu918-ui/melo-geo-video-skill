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

export interface RetroArcadeCue extends TimedCue {
  audioFile: string;
  durationSec: number;
  startSec: number;
  padSec?: number;
}

export interface RetroArcadeEpisode {
  id: string;
  format: "retro-arcade";
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  cues: RetroArcadeCue[];
}

export interface RetroArcadeProps {
  [key: string]: unknown;
  episode: RetroArcadeEpisode;
}

/** Crisp pure-code Pixel Sprite Character (zero external images needed!) */
const PixelPerson: React.FC<{ shirt: string; hair?: string; x: number; y: number; scale?: number; bob?: number }> = ({
  shirt,
  hair = "#1E1B4B",
  x,
  y,
  scale = 8,
  bob = 0,
}) => (
  <svg
    width={10 * scale}
    height={16 * scale}
    viewBox="0 0 10 16"
    style={{ position: "absolute", left: x, top: y + bob, imageRendering: "pixelated" }}
  >
    {/* Hair */}
    <rect x="2" y="0" width="6" height="2" fill={hair} />
    <rect x="1" y="1" width="1" height="2" fill={hair} />
    {/* Head */}
    <rect x="2" y="2" width="6" height="4" fill="#FDE68A" />
    {/* Glasses/Eyes */}
    <rect x="3" y="3" width="2" height="1" fill="#0F172A" />
    <rect x="6" y="3" width="2" height="1" fill="#0F172A" />
    {/* Shirt */}
    <rect x="1" y="6" width="8" height="5" fill={shirt} />
    {/* Hands */}
    <rect x="0" y="7" width="1" height="3" fill="#FDE68A" />
    <rect x="9" y="7" width="1" height="3" fill="#FDE68A" />
    {/* Pants */}
    <rect x="2" y="11" width="2.5" height="4" fill="#1E293B" />
    <rect x="5.5" y="11" width="2.5" height="4" fill="#1E293B" />
    {/* Shoes */}
    <rect x="1" y="15" width="3.5" height="1" fill="#0F172A" />
    <rect x="5.5" y="15" width="3.5" height="1" fill="#0F172A" />
  </svg>
);

const RedStamp: React.FC<{ text: string; frame: number; triggerFrame: number; fps: number; right?: number; top?: number }> = ({
  text,
  frame,
  triggerFrame,
  fps,
  right = 150,
  top = 200,
}) => {
  if (frame < triggerFrame) return null;
  const p = spring({ frame: frame - triggerFrame, fps, config: { damping: 10, stiffness: 220 } });
  const scale = interpolate(p, [0, 1], [2.4, 1]);
  return (
    <div
      style={{
        position: "absolute",
        right,
        top,
        padding: "10px 26px",
        border: "6px solid #DC2626",
        background: "rgba(127, 29, 29, 0.88)",
        color: "#FEF2F2",
        fontSize: 44,
        fontWeight: 900,
        letterSpacing: 6,
        transform: `rotate(-8deg) scale(${scale})`,
        opacity: p,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.45)",
        zIndex: 55,
      }}
    >
      {text}
    </div>
  );
};

export const RetroArcadeVideo: React.FC<RetroArcadeProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = new Map(episode.cues.map((c) => [c.id, c]));
  const c = (id: string) => cueMap.get(id)!;

  const fBill = c("a02").startFrame;
  const fGacha = c("a03").startFrame;
  const f2026 = c("a04").startFrame;
  const fRound1 = c("a05").startFrame;
  const fFactory = c("a06").startFrame;
  const fStems = c("a07").startFrame;
  const fPrice = c("a08").startFrame;
  const fMuseum = c("a09").startFrame;

  const is2026 = frame >= f2026;
  const stepTick = Math.floor(frame / 6);
  const pixelBob = (stepTick % 2) * 5;

  const bgmVolume = (f: number) => {
    const speaking = episode.cues.some((q) => f >= q.startFrame && f < q.startFrame + q.speakingFrames);
    const fadeOut = interpolate(f, [episode.totalFrames - 30, episode.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (speaking ? 0.14 : 0.28) * fadeOut;
  };

  return (
    <AbsoluteFill style={{ background: "#1B203D", overflow: "hidden", color: "#FEF9C3", fontFamily: "'PingFang SC', 'Menlo', monospace" }}>
      {/* ================= SCENE 1: 2019 ARCHAEOLOGY & ¥20,000 BILL (a01–a02) ================= */}
      {frame < fGacha && (
        <AbsoluteFill style={{ background: frame < fBill ? "#E8933A" : "#22294D" }}>
          {frame < fBill ? (
            // Archaeological excavation site (homage to Graphite Orange)
            <>
              <div style={{ position: "absolute", left: 0, right: 0, top: 430, height: 14, background: "#FEF3C7" }} />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 520,
                  bottom: 0,
                  background: "repeating-linear-gradient(180deg, #B46927 0px, #B46927 42px, #9A541C 42px, #9A541C 84px)",
                  borderTop: "8px solid #78350F",
                }}
              />
              <PixelPerson shirt="#D97706" hair="#78350F" x={580} y={395} scale={12} bob={pixelBob} />
              {/* Unearthed 2019 Music Production Invoice Artifact */}
              <div
                style={{
                  position: "absolute",
                  left: 980,
                  top: 250 + Math.sin(frame * 0.18) * 8,
                  width: 390,
                  padding: "26px 30px",
                  background: "#FEF9C3",
                  color: "#1E293B",
                  border: "6px solid #1E293B",
                  boxShadow: "12px 12px 0 rgba(0,0,0,0.35)",
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>出土文物 · NO.2019</div>
                <div style={{ fontSize: 38, fontWeight: 900, marginTop: 8 }}>古法写歌账单</div>
                <div style={{ fontSize: 24, marginTop: 10, color: "#475569" }}>年代：公元 2019 年</div>
                <div style={{ fontSize: 24, color: "#475569" }}>出土地：录音棚遗址</div>
              </div>
            </>
          ) : (
            // 4-Person Studio Bill Explosion (a02)
            <div style={{ padding: "140px 100px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              {/* Pixel Windows */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 36 }}>
                {[
                  { role: "作词老师", fee: "¥3,000", shirt: "#38BDF8" },
                  { role: "编曲大佬", fee: "¥8,000", shirt: "#F43F5E" },
                  { role: "租录音棚", fee: "¥4,500", shirt: "#A855F7" },
                  { role: "混音母带", fee: "¥5,500", shirt: "#22C55E" },
                ].map((st, idx) => {
                  const pCard = spring({ frame: frame - (fBill + idx * 10), fps, config: { damping: 14 } });
                  return (
                    <div
                      key={st.role}
                      style={{
                        background: "#151933",
                        border: "4px solid #64748B",
                        padding: "28px 20px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 18,
                        opacity: pCard,
                        transform: `translateY(${(1 - pCard) * 26}px)`,
                      }}
                    >
                      <div style={{ position: "relative", width: 96, height: 150 }}>
                        <PixelPerson shirt={st.shirt} x={8} y={0} scale={8} bob={idx % 2 === 0 ? pixelBob : 5 - pixelBob} />
                      </div>
                      <div style={{ fontSize: 30, fontWeight: 800, color: "#F8FAFC" }}>{st.role}</div>
                      <div style={{ fontSize: 38, fontWeight: 900, color: "#FACC15" }}>{st.fee}</div>
                    </div>
                  );
                })}
              </div>

              {/* Ticking Total Cost Bar */}
              <div
                style={{
                  marginBottom: 95,
                  padding: "22px 40px",
                  background: "#0F172A",
                  border: "5px solid #F59E0B",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 34, color: "#94A3B8" }}>一首歌总账单（周期 3 周）</span>
                <span style={{ fontSize: 66, fontWeight: 900, color: "#EF4444" }}>
                  ¥{Math.min(21000, Math.round(interpolate(frame, [fBill, fBill + 45], [3000, 21000], { extrapolateRight: "clamp" }))).toLocaleString()}
                </span>
              </div>
              <RedStamp text="史实" frame={frame} triggerFrame={fBill + 36} fps={fps} right={120} top={145} />
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ================= SCENE 2: OVERSEAS GACHA BLIND BOX (a03) ================= */}
      {frame >= fGacha && frame < f2026 && (
        <AbsoluteFill style={{ background: "#161B33", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 1240,
              padding: "46px 56px",
              background: "#0B1022",
              border: "6px solid #64748B",
              boxShadow: "16px 16px 0 rgba(0,0,0,0.45)",
              marginBottom: 70,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#94A3B8", marginBottom: 24 }}>
              <span>C:\ANCIENT_AI_MUSIC\GACHA.EXE</span>
              <span style={{ color: "#F43F5E" }}>BILLING: USD $ / MONTH</span>
            </div>
            <div style={{ fontSize: 54, fontWeight: 900, color: "#FEF9C3", marginBottom: 28 }}>
              古代海外抽卡器 · 第 {Math.min(48, 12 + Math.floor((frame - fGacha) / 3))} 抽
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
              {[
                { label: "抽卡 #46", res: "中文咬字跑偏", bad: true },
                { label: "抽卡 #47", res: "副歌改不了局部", bad: true },
                { label: "抽卡 #48", res: "积分耗尽请充美元", bad: true },
              ].map((g, i) => (
                <div
                  key={g.label}
                  style={{
                    padding: "26px 22px",
                    background: "#1E293B",
                    border: `4px solid ${(stepTick + i) % 3 === 0 ? "#F43F5E" : "#334155"}`,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 22, color: "#94A3B8" }}>{g.label}</div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#FDA4AF", marginTop: 12 }}>{g.res}</div>
                </div>
              ))}
            </div>
          </div>
          <RedStamp text="史实" frame={frame} triggerFrame={fGacha + 34} fps={fps} right={240} top={180} />
        </AbsoluteFill>
      )}

      {/* ================= SCENE 3: 2026 DISCOVERY + ROUND 1 ARCADE PK (a04–a05) ================= */}
      {frame >= f2026 && frame < fFactory && (
        <AbsoluteFill style={{ background: "#191E3A" }}>
          {frame < fRound1 ? (
            // Flip-clock 2026 & Mini-Program discovery card
            <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 70 }}>
              <div
                style={{
                  padding: "16px 46px",
                  background: "#0F172A",
                  border: "6px solid #FACC15",
                  fontSize: 78,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 8,
                  marginBottom: 42,
                }}
              >
                2026 · 古代结束
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 34,
                  padding: "34px 48px",
                  background: "#1E293B",
                  border: "5px solid #22C55E",
                  boxShadow: "12px 12px 0 rgba(0,0,0,0.45)",
                }}
              >
                <Img src={staticFile("brand/logo-melo.png")} style={{ width: 112, height: 112, borderRadius: 24 }} />
                <div>
                  <div style={{ fontSize: 24, color: "#4ADE80", fontWeight: 800 }}>现代出土神器 · 微信小程序（免下载）</div>
                  <div style={{ fontSize: 54, fontWeight: 900, color: "#FFF", marginTop: 6 }}>MELO 音乐</div>
                  <div style={{ fontSize: 26, color: "#CBD5E1", marginTop: 6 }}>微信小程序 / App / PC 端全端无阉割</div>
                </div>
              </div>
            </div>
          ) : (
            // ROUND 1 FIGHTING GAME HP BAR DUEL!
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "repeating-conic-gradient(from 0deg at 50% 54%, #251B42 0deg 15deg, #1A1432 15deg 30deg)",
                padding: "110px 100px 140px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {/* Dual Arcade HP Bars */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 1fr", alignItems: "center", gap: 20 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 800, marginBottom: 8 }}>
                    <span>古法写歌（3周 · ¥20,000）</span>
                    <span style={{ color: "#F43F5E" }}>KO!</span>
                  </div>
                  <div style={{ height: 34, background: "#0F172A", border: "4px solid #FFF", padding: 3 }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${interpolate(frame, [fRound1 + 12, fRound1 + 42], [100, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
                        background: "#EF4444",
                      }}
                    />
                  </div>
                </div>

                <div style={{ textAlign: "center", fontSize: 48, fontWeight: 900, color: "#FACC15" }}>VS</div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 800, marginBottom: 8 }}>
                    <span style={{ color: "#4ADE80" }}>MELO 音乐（哼2句 · 3分钟）</span>
                    <span style={{ color: "#4ADE80" }}>100%</span>
                  </div>
                  <div style={{ height: 34, background: "#0F172A", border: "4px solid #FFF", padding: 3 }}>
                    <div style={{ height: "100%", width: "100%", background: "#22C55E" }} />
                  </div>
                </div>
              </div>

              <div style={{ textAlign: "center", fontSize: 82, fontWeight: 900, color: "#FEF08A", textShadow: "6px 6px 0 #7C2D12", letterSpacing: 6 }}>
                ROUND 1 · 降维打击
              </div>

              {/* Two Pixel Fighters */}
              <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: 260, position: "relative" }}>
                <div style={{ position: "relative", width: 140, height: 220, opacity: interpolate(frame, [fRound1 + 32, fRound1 + 46], [1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
                  <PixelPerson shirt="#EF4444" x={10} y={20} scale={12} bob={0} />
                </div>
                <div style={{ position: "relative", width: 140, height: 220 }}>
                  <PixelPerson shirt="#22C55E" x={10} y={10} scale={12} bob={pixelBob} />
                </div>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ================= SCENE 4: PIXEL FACTORY + ¥58 PRICE SHOCK (a06–a08) ================= */}
      {frame >= fFactory && frame < fMuseum && (
        <AbsoluteFill style={{ background: "#1B2340", padding: "120px 96px 140px" }}>
          <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#FEF08A" }}>
              {frame < fStems
                ? "现代黑科技 01 · 万物输入 + 对话局部精修"
                : frame < fPrice
                  ? "现代黑科技 02 · 12 分轨无损 WAV + MIDI + 8 分钟"
                  : "现代物价震惊考古队 · 月卡 ¥58 + 每日免费积分"}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26 }}>
              {[
                {
                  active: true,
                  tag: "INPUT // 零门槛",
                  title: "一句话 / 照片 / 哼唱",
                  desc: "不满意直接聊天改局部，告别抽盲盒",
                  border: "#38BDF8",
                },
                {
                  active: frame >= fStems,
                  tag: "PRO // 硬核交付",
                  title: "12 分轨 WAV + MIDI",
                  desc: "最长 8 分钟完整大歌 · 全端无阉割",
                  border: "#A855F7",
                },
                {
                  active: frame >= fPrice,
                  tag: "PRICE // 极致真香",
                  title: "月卡 ¥58 + 每日免费",
                  desc: "打开自动重置免费积分，日常零成本",
                  border: "#FACC15",
                },
              ].map((card) => (
                <div
                  key={card.tag}
                  style={{
                    padding: "32px 28px",
                    background: "#0F172A",
                    border: `5px solid ${card.active ? card.border : "#334155"}`,
                    boxShadow: card.active ? "10px 10px 0 rgba(0,0,0,0.45)" : "none",
                    opacity: card.active ? 1 : 0.25,
                    transform: card.active ? "translateY(0)" : "translateY(14px)",
                  }}
                >
                  <div style={{ fontSize: 20, color: card.border, fontWeight: 800 }}>{card.tag}</div>
                  <div style={{ fontSize: 36, fontWeight: 900, color: "#FFF", marginTop: 14 }}>{card.title}</div>
                  <div style={{ fontSize: 24, color: "#CBD5E1", marginTop: 14, lineHeight: 1.45 }}>{card.desc}</div>
                </div>
              ))}
            </div>

            {/* Pixel Conveyor Strip */}
            <div
              style={{
                height: 30,
                background: "repeating-linear-gradient(90deg, #334155 0px, #334155 28px, #FACC15 28px, #FACC15 44px)",
                backgroundPosition: `${(frame * 8) % 44}px 0`,
                border: "4px solid #0F172A",
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* ================= SCENE 5: MUSEUM DISPLAY CASE FINALE (a09) ================= */}
      {frame >= fMuseum && (
        <AbsoluteFill style={{ background: "#14182D", alignItems: "center", justifyContent: "center", paddingBottom: 80 }}>
          <div style={{ display: "flex", gap: 48, alignItems: "stretch" }}>
            {/* Old Artifact in Glass Case */}
            <div
              style={{
                width: 440,
                padding: "34px 30px",
                background: "rgba(30,41,59,0.55)",
                border: "5px solid #64748B",
                textAlign: "center",
                opacity: 0.72,
              }}
            >
              <div style={{ fontSize: 22, color: "#94A3B8" }}>【已入馆封存】</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#F87171", marginTop: 18, textDecoration: "line-through" }}>
                ¥20,000 做歌账单
              </div>
              <div style={{ fontSize: 22, color: "#94A3B8", marginTop: 14 }}>公元 2019 · 古代高门槛写歌</div>
            </div>

            {/* Modern Champion Plaque */}
            <div
              style={{
                width: 760,
                padding: "36px 42px",
                background: "#0F172A",
                border: "6px solid #22C55E",
                boxShadow: "14px 14px 0 rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <Img src={staticFile("brand/logo-melo.png")} style={{ width: 78, height: 78, borderRadius: 18 }} />
                <div>
                  <div style={{ fontSize: 22, color: "#4ADE80", fontWeight: 800 }}>会员完整商用版权 · 直发全平台</div>
                  <div style={{ fontSize: 52, fontWeight: 900, color: "#FFF" }}>微信小程序搜：MELO 音乐</div>
                </div>
              </div>
              <div style={{ fontSize: 25, color: "#FEF08A", marginTop: 22 }}>
                QQ 音乐 · 网易云 · 汽水 · 酷狗 · 抖音 / B 站 / 小红书合规商用
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Persistent Top-Left Retro Pixel Clock & Top-Right Series Badge */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 44,
          right: 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 60,
        }}
      >
        <div
          style={{
            padding: "10px 22px",
            background: "#0F172A",
            border: `4px solid ${is2026 ? "#22C55E" : "#FACC15"}`,
            fontSize: 24,
            fontWeight: 900,
            color: is2026 ? "#4ADE80" : "#FACC15",
          }}
        >
          {is2026 ? "公元 2026 · 现代" : "公元 2019 · 古代"}
        </div>
        <div
          style={{
            padding: "8px 18px",
            background: "rgba(15,23,42,0.85)",
            border: "3px solid #64748B",
            fontSize: 20,
            color: "#CBD5E1",
          }}
        >
          音乐考古队 · EP.01
        </div>
      </div>

      {/* ================= AUDIO ARCHITECTURE ================= */}
      <Audio src={staticFile("sfx/arcade_bgm.wav")} loop volume={bgmVolume} />
      <Sequence from={fBill + 36} durationInFrames={16}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={fGacha + 34} durationInFrames={16}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={f2026} durationInFrames={18}>
        <Audio src={staticFile("sfx/coin_up.wav")} volume={0.52} />
      </Sequence>
      <Sequence from={fRound1} durationInFrames={14}>
        <Audio src={staticFile("sfx/pixel_blip.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={fPrice} durationInFrames={18}>
        <Audio src={staticFile("sfx/coin_up.wav")} volume={0.55} />
      </Sequence>

      {episode.cues.map((cue) => (
        <Sequence key={cue.id} from={cue.startFrame} durationInFrames={cue.totalFrames}>
          <Audio src={staticFile(cue.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      <BalancedSubtitle cues={episode.cues} frame={frame} variant="arcade" maxCharsPerLine={23} bottomOffset={34} />
    </AbsoluteFill>
  );
};
