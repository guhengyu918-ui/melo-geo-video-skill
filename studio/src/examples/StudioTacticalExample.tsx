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

export interface StudioTacticalCue extends TimedCue {
  audioFile: string;
  durationSec: number;
  startSec: number;
  padSec?: number;
}

export interface StudioTacticalEpisode {
  id: string;
  format: "studio-tactical";
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  cues: StudioTacticalCue[];
}

export interface StudioTacticalProps {
  [key: string]: unknown;
  episode: StudioTacticalEpisode;
}

const STEMS = [
  { id: "01", name: "主唱 Vocal", color: "#F59E0B", group: "guofeng" },
  { id: "02", name: "和声 Choir", color: "#FBBF24", group: "both" },
  { id: "03", name: "琵琶 Pipa", color: "#38BDF8", group: "guofeng" },
  { id: "04", name: "笛子 Flute", color: "#22D3EE", group: "guofeng" },
  { id: "05", name: "古筝 Guzheng", color: "#38BDF8", group: "guofeng" },
  { id: "06", name: "二胡 Erhu", color: "#0EA5E9", group: "guofeng" },
  { id: "07", name: "鼓组 Drums", color: "#F43F5E", group: "citypop" },
  { id: "08", name: "贝斯 Bass", color: "#FB7185", group: "citypop" },
  { id: "09", name: "电钢 Keys", color: "#A78BFA", group: "citypop" },
  { id: "10", name: "合成器 Synth", color: "#C084FC", group: "citypop" },
  { id: "11", name: "弦乐 Strings", color: "#34D399", group: "both" },
  { id: "12", name: "母带 Master", color: "#F59E0B", group: "both" },
];

const HEX_AXES = [
  { label: "全端无阉割", sub: "小程序/App/PC", angle: -90 },
  { label: "58元+日免", sub: "极致性价比", angle: -30 },
  { label: "12分轨WAV", sub: "MIDI+8分钟", angle: 30 },
  { label: "21语种方言", sub: "粤/闽/藏/蒙", angle: 90 },
  { label: "国风民乐", sub: "8大民族乐器", angle: 150 },
  { label: "合规商用", sub: "6大平台直发", angle: 210 },
];

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export const StudioTacticalVideo: React.FC<StudioTacticalProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = new Map(episode.cues.map((c) => [c.id, c]));
  const c = (id: string) => cueMap.get(id)!;

  // Phase boundaries anchored directly to exact TTS cue frames
  const fSunoStart = c("c01").startFrame;
  const fPaywall = c("c03").startFrame;
  const fDrop = c("c04").startFrame;
  const fPlatforms = c("c05").startFrame;
  const fPricing = c("c06").startFrame;
  const fMixer = c("c07").startFrame;
  const fGuofengDemoStart = c("c08").startFrame + c("c08").speakingFrames - 2;
  const fGuofengDemoEnd = c("c09").startFrame;
  const fCitypopDemoStart = c("c09").startFrame + c("c09").speakingFrames - 2;
  const fCitypopDemoEnd = c("c10").startFrame;
  const fDialects = c("c10").startFrame;
  const fMultimodal = c("c11").startFrame;
  const fDuel = c("c12").startFrame;
  const fMvp = c("c13").startFrame;
  const fOutro = c("c14").startFrame;

  const isGuofengPlaying = frame >= fGuofengDemoStart && frame < fGuofengDemoEnd;
  const isCitypopPlaying = frame >= fCitypopDemoStart && frame < fCitypopDemoEnd;
  const isDemoPlaying = isGuofengPlaying || isCitypopPlaying;
  const isTensionPause = frame >= fPaywall + c("c03").speakingFrames - 10 && frame < fDrop;

  // Dynamic BGM ducking: drops during paywall tension, mutes cleanly for real MELO showcases, ducks smoothly during voiceover
  const bgmVolume = (f: number) => {
    if (f >= fGuofengDemoStart - 8 && f <= fGuofengDemoEnd + 6) return 0;
    if (f >= fCitypopDemoStart - 8 && f <= fCitypopDemoEnd + 6) return 0;
    if (f >= fPaywall + 30 && f < fDrop - 2) {
      return interpolate(f, [fPaywall + 30, fPaywall + 55], [0.16, 0.04], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (f >= fDrop && f < fDrop + 24) {
      return interpolate(f, [fDrop, fDrop + 12, fDrop + 24], [0.34, 0.24, 0.17], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    const isSpeaking = episode.cues.some((q) => f >= q.startFrame && f < q.startFrame + q.speakingFrames);
    const fadeOut = interpolate(f, [episode.totalFrames - 36, episode.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (isSpeaking ? 0.16 : 0.28) * fadeOut;
  };

  // Beat pulse @ 122 BPM
  const beatPhase = ((frame / fps) * (122 / 60)) % 1;
  const beatKick = Math.pow(1 - beatPhase, 4);

  // Determine current visual act
  const act =
    frame < fDrop
      ? "suno"
      : frame < fMixer
        ? "hex"
        : frame < fDuel
          ? "mixer"
          : frame < fOutro
            ? "duel"
            : "outro";

  const secNow = frame / fps;
  const mm = String(Math.floor(secNow / 60)).padStart(2, "0");
  const ss = String(Math.floor(secNow % 60)).padStart(2, "0");
  const ff = String(frame % fps).padStart(2, "0");

  return (
    <AbsoluteFill style={{ background: "#070A12", overflow: "hidden", color: "#F8FAFC" }}>
      {/* Tactile Dark Studio Grid + Dynamic Tactical Glow */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <pattern id="tacGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
          </pattern>
          <radialGradient id="glowRed" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="rgba(244,63,94,0.22)" />
            <stop offset="100%" stopColor="rgba(7,10,18,0)" />
          </radialGradient>
          <radialGradient id="glowCyan" cx="52%" cy="46%" r="58%">
            <stop offset="0%" stopColor="rgba(56,189,248,0.20)" />
            <stop offset="55%" stopColor="rgba(245,158,11,0.08)" />
            <stop offset="100%" stopColor="rgba(7,10,18,0)" />
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#tacGrid)" />
        <rect
          width="1920"
          height="1080"
          fill={act === "suno" ? "url(#glowRed)" : "url(#glowCyan)"}
          opacity={0.75 + beatKick * 0.25}
        />
      </svg>

      {/* Top Minimal Tactical Studio Telemetry Bar */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 40,
          fontFamily: "'Menlo', 'SF Mono', monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: act === "suno" ? "#F43F5E" : "#38BDF8",
              boxShadow: act === "suno" ? "0 0 12px #F43F5E" : "0 0 12px #38BDF8",
              opacity: 0.65 + 0.35 * Math.sin(frame * 0.25),
            }}
          />
          <span style={{ fontSize: 18, letterSpacing: 2.5, color: "#94A3B8" }}>
            MELO STUDIO · OFFICIAL BENCHMARK // {mm}:{ss}:{ff}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 18 }}>
            {Array.from({ length: 14 }).map((_, i) => {
              const h = isDemoPlaying
                ? 5 + Math.abs(Math.sin(frame * 0.42 + i * 0.9)) * 13
                : 3 + beatKick * (8 + (i % 5) * 2) * (isTensionPause ? 0.25 : 1);
              return (
                <div
                  key={i}
                  style={{
                    width: 4,
                    height: Math.max(3, h),
                    borderRadius: 2,
                    background: i > 10 ? "#F59E0B" : act === "suno" ? "#F43F5E" : "#38BDF8",
                  }}
                />
              );
            })}
          </div>
          <span style={{ fontSize: 16, letterSpacing: 1.8, color: "#CBD5E1" }}>
            {isGuofengPlaying
              ? "LIVE AUDIO · MELO 国风《山海》"
              : isCitypopPlaying
                ? "LIVE AUDIO · MELO 日语《真夜中》"
                : "48kHz · 12-STEM ENGINE"}
          </span>
        </div>
      </div>

      {/* ================= ACT 1: SUNO v6.1 ALERT & PAYWALL LOCKDOWN ================= */}
      {act === "suno" && (
        <AbsoluteFill style={{ padding: "110px 90px 140px" }}>
          {(() => {
            const pIn = spring({ frame: frame - fSunoStart, fps, config: { damping: 16, stiffness: 130 } });
            const pLock = spring({ frame: frame - fPaywall, fps, config: { damping: 13, stiffness: 170 } });
            const radarR = ((frame * 7) % 440) + 90;
            return (
              <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", gap: 70 }}>
                {/* Left: Suno Logo + Radar Pulse */}
                <div
                  style={{
                    flex: "0 0 540px",
                    height: 540,
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${0.88 + 0.12 * pIn})`,
                    opacity: pIn,
                  }}
                >
                  <svg width={540} height={540} style={{ position: "absolute" }}>
                    <circle cx={270} cy={270} r={140} fill="none" stroke="rgba(244,63,94,0.22)" strokeWidth={1.5} />
                    <circle cx={270} cy={270} r={220} fill="none" stroke="rgba(244,63,94,0.14)" strokeWidth={1.5} strokeDasharray="6 6" />
                    <circle
                      cx={270}
                      cy={270}
                      r={radarR * 0.55}
                      fill="none"
                      stroke="rgba(244,63,94,0.48)"
                      strokeWidth={2}
                      opacity={Math.max(0, 1 - radarR / 460)}
                    />
                  </svg>
                  <div
                    style={{
                      width: 210,
                      height: 210,
                      borderRadius: 44,
                      overflow: "hidden",
                      boxShadow: "0 24px 60px rgba(244,63,94,0.34), 0 0 0 2px rgba(244,63,94,0.5)",
                      position: "relative",
                    }}
                  >
                    <Img src={staticFile("brand/logo-suno.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      bottom: 58,
                      padding: "8px 22px",
                      borderRadius: 999,
                      background: "rgba(244,63,94,0.16)",
                      border: "1px solid rgba(244,63,94,0.55)",
                      fontFamily: "'Menlo', monospace",
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#FDA4AF",
                      letterSpacing: 1.5,
                    }}
                  >
                    2026.12.14 · RELEASE
                  </div>
                </div>

                {/* Right: Version Specs + Paywall Slam */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
                  <div style={{ fontSize: 24, color: "#FB7185", fontWeight: 700, letterSpacing: 4 }}>
                    LIVE HOTSPOT // 行业重磅版本
                  </div>
                  <div style={{ fontSize: 82, fontWeight: 800, letterSpacing: -1, lineHeight: 1.05 }}>
                    Suno <span style={{ color: "#F43F5E" }}>v6.1</span> 实测
                  </div>

                  {/* Real Dec 2026 upgrades */}
                  <div style={{ display: "flex", gap: 18, marginTop: 6 }}>
                    {["混音更清透", "人声咬字更准", "分轨更干净"].map((tag, i) => {
                      const pTag = spring({ frame: frame - (c("c02").startFrame + i * 8), fps, config: { damping: 15 } });
                      return (
                        <div
                          key={tag}
                          style={{
                            padding: "14px 24px",
                            borderRadius: 12,
                            background: "rgba(30,41,59,0.7)",
                            border: "1px solid rgba(148,163,184,0.28)",
                            fontSize: 26,
                            fontWeight: 600,
                            color: "#E2E8F0",
                            opacity: frame >= c("c02").startFrame ? pTag : 0.18,
                            transform: `translateY(${(1 - pTag) * 14}px)`,
                          }}
                        >
                          ✓ {tag}
                        </div>
                      );
                    })}
                  </div>

                  {/* Paywall Lockdown Banner slams in at c03 */}
                  {frame >= fPaywall && (
                    <div
                      style={{
                        marginTop: 14,
                        padding: "28px 34px",
                        borderRadius: 18,
                        background: "linear-gradient(135deg, rgba(136,19,55,0.88), rgba(69,10,10,0.92))",
                        border: "2px solid #F43F5E",
                        boxShadow: "0 20px 55px rgba(244,63,94,0.35)",
                        transform: `scale(${0.92 + 0.08 * pLock}) translateY(${(1 - pLock) * 24}px)`,
                        opacity: pLock,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                        <span style={{ fontSize: 22, fontFamily: "'Menlo', monospace", color: "#FDA4AF", letterSpacing: 2 }}>
                          ACCESS RESTRICTED // 付费墙拦截
                        </span>
                        <span
                          style={{
                            padding: "4px 14px",
                            borderRadius: 6,
                            background: "#F43F5E",
                            color: "#FFF",
                            fontSize: 18,
                            fontWeight: 800,
                          }}
                        >
                          LOCKED
                        </span>
                      </div>
                      <div style={{ fontSize: 38, fontWeight: 800, color: "#FFF", lineHeight: 1.3 }}>
                        v6.1 仅限 Pro / Premier 美元会员
                      </div>
                      <div style={{ fontSize: 25, color: "#FECDD3", marginTop: 8 }}>
                        免费层锁死 v6-mini · 海外网络门槛 · 美元订阅无中文本土合规授权
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= ACT 2: MELO HEXAGONAL WARRIOR + ALL PLATFORMS + ¥58 ================= */}
      {act === "hex" && (
        <AbsoluteFill style={{ padding: "100px 80px 135px" }}>
          {(() => {
            const pDrop = spring({ frame: frame - fDrop, fps, config: { damping: 12, stiffness: 150 } });
            const pPlat = spring({ frame: frame - fPlatforms, fps, config: { damping: 14, stiffness: 130 } });
            const pPrice = spring({ frame: frame - fPricing, fps, config: { damping: 14, stiffness: 135 } });
            const catBob = Math.sin(frame * 0.14) * 7;

            const cx = 310;
            const cy = 310;
            const maxR = 205;
            const hexPts = (scale: number) =>
              HEX_AXES.map((a) => {
                const pt = polar(cx, cy, maxR * scale, a.angle);
                return `${pt.x},${pt.y}`;
              }).join(" ");

            const statScale = interpolate(pDrop, [0, 1], [0.15, 0.96]);

            return (
              <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", gap: 56 }}>
                {/* Left: Official MELO Cat + Glowing 6-Axis Hexagon Radar */}
                <div style={{ flex: "0 0 640px", height: 640, position: "relative" }}>
                  <svg width={620} height={620} style={{ position: "absolute", left: 10, top: 10 }}>
                    {[0.33, 0.66, 1].map((s, idx) => (
                      <polygon
                        key={idx}
                        points={hexPts(s)}
                        fill="none"
                        stroke="rgba(56,189,248,0.22)"
                        strokeWidth={idx === 2 ? 2 : 1}
                      />
                    ))}
                    {HEX_AXES.map((a, idx) => {
                      const pt = polar(cx, cy, maxR, a.angle);
                      return (
                        <line
                          key={idx}
                          x1={cx}
                          y1={cy}
                          x2={pt.x}
                          y2={pt.y}
                          stroke="rgba(148,163,184,0.2)"
                          strokeWidth={1}
                        />
                      );
                    })}
                    {/* Full Hexagonal Warrior Polygon */}
                    <polygon
                      points={hexPts(statScale)}
                      fill="rgba(56,189,248,0.22)"
                      stroke="#38BDF8"
                      strokeWidth={3.5}
                      style={{ filter: "drop-shadow(0 0 18px rgba(56,189,248,0.55))" }}
                    />
                    {HEX_AXES.map((a, idx) => {
                      const pt = polar(cx, cy, maxR * statScale, a.angle);
                      return <circle key={idx} cx={pt.x} cy={pt.y} r={6} fill="#F59E0B" stroke="#FFF" strokeWidth={2} />;
                    })}
                  </svg>

                  {/* Axis Labels */}
                  {HEX_AXES.map((a, idx) => {
                    const pt = polar(cx + 10, cy + 10, maxR + 58, a.angle);
                    return (
                      <div
                        key={idx}
                        style={{
                          position: "absolute",
                          left: pt.x - 86,
                          top: pt.y - 24,
                          width: 172,
                          textAlign: "center",
                        }}
                      >
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>{a.label}</div>
                        <div style={{ fontSize: 16, color: "#38BDF8", fontWeight: 600 }}>{a.sub}</div>
                      </div>
                    );
                  })}

                  {/* Official HD Siamese Cat Mascot centered inside Hexagon */}
                  <div
                    style={{
                      position: "absolute",
                      left: cx - 102,
                      top: cy - 115 + catBob,
                      width: 224,
                      height: 224,
                      borderRadius: "50%",
                      background: "radial-gradient(circle, rgba(245,158,11,0.26) 0%, rgba(7,10,18,0) 72%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${pDrop})`,
                    }}
                  >
                    <Img
                      src={staticFile("brand/cat-front-cutout.png")}
                      style={{
                        width: 210,
                        height: 210,
                        objectFit: "contain",
                        filter: "drop-shadow(0 16px 28px rgba(0,0,0,0.65))",
                      }}
                    />
                  </div>
                </div>

                {/* Right: Brand Header + Full Platform Cards + ¥58 Pricing Bomb */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <Img
                      src={staticFile("brand/logo-melo.png")}
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: 20,
                        boxShadow: "0 0 30px rgba(245,158,11,0.45)",
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 20, color: "#F59E0B", fontWeight: 700, letterSpacing: 3 }}>
                        OFFICIAL // 国产全能六边形战士
                      </div>
                      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>MELO 音乐</div>
                    </div>
                  </div>

                  {/* Platform Parity Strip (c05) */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 16,
                      opacity: frame >= fPlatforms ? pPlat : 0.25,
                      transform: `translateY(${frame >= fPlatforms ? (1 - pPlat) * 18 : 18}px)`,
                    }}
                  >
                    {[
                      { title: "微信小程序", desc: "免下载搜开即写", accent: "#22C55E" },
                      { title: "iOS / 安卓 App", desc: "全商店同步上架", accent: "#38BDF8" },
                      { title: "PC Web 网页端", desc: "h.51melo.com", accent: "#F59E0B" },
                    ].map((pl) => (
                      <div
                        key={pl.title}
                        style={{
                          padding: "20px 22px",
                          borderRadius: 16,
                          background: "rgba(15,23,42,0.85)",
                          border: `1.5px solid ${pl.accent}55`,
                          boxShadow: `0 12px 30px ${pl.accent}18`,
                        }}
                      >
                        <div style={{ fontSize: 15, color: pl.accent, fontWeight: 700, letterSpacing: 1 }}>
                          全端一致 · 零阉割
                        </div>
                        <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>{pl.title}</div>
                        <div style={{ fontSize: 19, color: "#94A3B8", marginTop: 4 }}>{pl.desc}</div>
                      </div>
                    ))}
                  </div>

                  {/* Pricing & Daily Free Credits (c06) */}
                  {frame >= fPricing && (
                    <div
                      style={{
                        padding: "26px 32px",
                        borderRadius: 20,
                        background: "linear-gradient(135deg, rgba(14,116,144,0.45), rgba(30,41,59,0.92))",
                        border: "2px solid rgba(56,189,248,0.65)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        transform: `scale(${0.93 + 0.07 * pPrice})`,
                        opacity: pPrice,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 22, color: "#7DD3FC", fontWeight: 700 }}>
                          打开即领 · 每日自动重置免费积分
                        </div>
                        <div style={{ fontSize: 36, fontWeight: 800, marginTop: 6 }}>
                          零任务白嫖完整创作力
                        </div>
                      </div>
                      <div
                        style={{
                          textAlign: "right",
                          padding: "12px 26px",
                          borderRadius: 16,
                          background: "rgba(245,158,11,0.16)",
                          border: "1.5px solid #F59E0B",
                        }}
                      >
                        <div style={{ fontSize: 18, color: "#FDE68A" }}>国内月卡定价</div>
                        <div style={{ fontSize: 58, fontWeight: 900, color: "#FBBF24", lineHeight: 1.05 }}>
                          ¥58<span style={{ fontSize: 22, color: "#FEF3C7" }}>/月</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= ACT 3: LIVE 12-STEM HARDWARE MIXER + REAL DUAL EAR TEST ================= */}
      {act === "mixer" && (
        <AbsoluteFill style={{ padding: "95px 72px 135px" }}>
          {(() => {
            const pMix = spring({ frame: frame - fMixer, fps, config: { damping: 14, stiffness: 120 } });
            const demoBadge = isGuofengPlaying
              ? { title: "实曲原声试听 01 · 国风《山海》", sub: "琵琶 · 笛子 · 古筝 · 清澈中文女声", accent: "#F59E0B" }
              : isCitypopPlaying
                ? { title: "实曲原声试听 02 · 日语 City-Pop《真夜中》", sub: "21 语种海外音乐性直追一线 · 零罐头味", accent: "#C084FC" }
                : frame >= fMultimodal
                  ? { title: "多模态直觉创作 · 万物皆可成音乐", sub: "一句话 / 照片 / 哼唱 / 歌词 → 多轮对话局部精修", accent: "#38BDF8" }
                  : frame >= fDialects
                    ? { title: "21 语种 + 6 大方言 + 8 大国风民乐", sub: "粤 / 闽 / 藏 / 蒙 / 维 / 客 · 二胡 / 琵琶 / 唢呐 / 古筝", accent: "#34D399" }
                    : { title: "12 分轨无损音频引擎 · 最长 8 分钟", sub: "无损 WAV · 伴奏 · 12 分轨 Stems · 多乐器 MIDI · 简谱五线谱", accent: "#38BDF8" };

            return (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  opacity: pMix,
                }}
              >
                {/* Console Header + Live Ear-Test Banner */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 30 }}>
                  <div
                    style={{
                      flex: 1,
                      padding: "20px 30px",
                      borderRadius: 18,
                      background: "rgba(15,23,42,0.86)",
                      border: `2px solid ${demoBadge.accent}`,
                      boxShadow: `0 0 36px ${demoBadge.accent}33`,
                    }}
                  >
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#FFF" }}>{demoBadge.title}</div>
                    <div style={{ fontSize: 23, color: demoBadge.accent, marginTop: 6, fontWeight: 600 }}>
                      {demoBadge.sub}
                    </div>
                  </div>

                  {/* Mini Official Cat Producer nodding to the beat */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "12px 24px",
                      borderRadius: 18,
                      background: "rgba(30,41,59,0.75)",
                      border: "1px solid rgba(148,163,184,0.25)",
                    }}
                  >
                    <Img
                      src={staticFile("brand/cat-side-cutout.png")}
                      style={{
                        width: 88,
                        height: 88,
                        objectFit: "contain",
                        transform: `translateY(${-beatKick * (isDemoPlaying ? 9 : 4)}px)`,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 18, color: "#94A3B8", fontFamily: "'Menlo', monospace" }}>EXPORT SPEC</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#FBBF24" }}>12 STEMS · WAV</div>
                      <div style={{ fontSize: 18, color: "#38BDF8" }}>MAX 8:00 MIN</div>
                    </div>
                  </div>
                </div>

                {/* Tactile 12-Channel Anodized Hardware Stem Console */}
                <div
                  style={{
                    flex: 1,
                    marginTop: 26,
                    padding: "28px 30px",
                    borderRadius: 24,
                    background: "linear-gradient(180deg, #111827 0%, #0B1120 100%)",
                    border: "1.5px solid rgba(148,163,184,0.22)",
                    boxShadow: "inset 0 2px 24px rgba(0,0,0,0.6)",
                    display: "grid",
                    gridTemplateColumns: "repeat(12, 1fr)",
                    gap: 14,
                  }}
                >
                  {STEMS.map((st, idx) => {
                    const active = isGuofengPlaying
                      ? st.group === "guofeng" || st.group === "both"
                      : isCitypopPlaying
                        ? st.group === "citypop" || st.group === "both"
                        : true;

                    const wave =
                      0.35 +
                      0.55 *
                        Math.abs(
                          Math.sin(frame * (isDemoPlaying ? 0.28 : 0.14) + idx * 0.72) *
                            Math.cos(frame * 0.11 + idx * 0.3),
                        );
                    const level = active ? Math.min(0.96, wave + (isDemoPlaying ? 0.18 : 0)) : 0.14;
                    const knobPct = 15 + level * 68;

                    return (
                      <div
                        key={st.id}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "14px 6px",
                          borderRadius: 14,
                          background: active ? "rgba(30,41,59,0.72)" : "rgba(15,23,42,0.45)",
                          border: active ? `1.5px solid ${st.color}66` : "1px solid rgba(51,65,85,0.4)",
                          opacity: active ? 1 : 0.42,
                        }}
                      >
                        {/* Channel ID + Solo LED */}
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: active ? st.color : "#334155",
                              boxShadow: active ? `0 0 10px ${st.color}` : "none",
                            }}
                          />
                          <span style={{ fontFamily: "'Menlo', monospace", fontSize: 15, color: "#94A3B8" }}>
                            CH {st.id}
                          </span>
                        </div>

                        {/* Vertical Fader Track + Glowing LED Segments */}
                        <div style={{ position: "relative", width: 34, height: 290, display: "flex", justifyContent: "center" }}>
                          {/* Recessed groove */}
                          <div
                            style={{
                              width: 8,
                              height: "100%",
                              borderRadius: 4,
                              background: "#020617",
                              boxShadow: "inset 0 2px 6px rgba(0,0,0,0.9)",
                              position: "relative",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                position: "absolute",
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: `${level * 100}%`,
                                background: `linear-gradient(180deg, #FFF 0%, ${st.color} 30%, ${st.color}55 100%)`,
                                boxShadow: `0 0 14px ${st.color}`,
                              }}
                            />
                          </div>
                          {/* Tactile Brushed Aluminum Fader Cap */}
                          <div
                            style={{
                              position: "absolute",
                              bottom: `${knobPct}%`,
                              width: 34,
                              height: 18,
                              borderRadius: 4,
                              background: "linear-gradient(180deg, #E2E8F0 0%, #94A3B8 50%, #475569 100%)",
                              border: "1px solid #F8FAFC",
                              boxShadow: "0 4px 10px rgba(0,0,0,0.7)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <div style={{ width: 22, height: 2, background: st.color }} />
                          </div>
                        </div>

                        {/* Stem Label */}
                        <div
                          style={{
                            fontSize: 17,
                            fontWeight: 700,
                            color: active ? "#F8FAFC" : "#64748B",
                            textAlign: "center",
                            lineHeight: 1.2,
                          }}
                        >
                          {st.name.split(" ")[0]}
                          <div style={{ fontSize: 12, color: st.color, fontFamily: "'Menlo', monospace", marginTop: 2 }}>
                            {st.name.split(" ")[1]}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Floating Detail Showcase Strip for c10 (Dialects & Folk) and c11 (Multimodal) */}
                {!isDemoPlaying && frame >= fDialects && (
                  <div
                    style={{
                      marginTop: 18,
                      padding: "16px 26px",
                      borderRadius: 14,
                      background: frame >= fMultimodal ? "rgba(56,189,248,0.14)" : "rgba(52,211,153,0.13)",
                      border: `1.5px solid ${frame >= fMultimodal ? "#38BDF8" : "#34D399"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 16,
                    }}
                  >
                    {frame < fMultimodal ? (
                      <>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#A7F3D0" }}>全语种与国风精准拿捏：</div>
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                          {["21 国际语种", "粤语", "闽南语", "藏语/蒙语/维语", "二胡·琵琶·古筝·唢呐"].map((tag) => (
                            <span
                              key={tag}
                              style={{
                                padding: "6px 14px",
                                borderRadius: 8,
                                background: "rgba(15,23,42,0.8)",
                                border: "1px solid rgba(52,211,153,0.5)",
                                fontSize: 20,
                                fontWeight: 700,
                                color: "#ECFDF5",
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#BAE6FD" }}>多模态一键成歌 + 对话局部精修：</div>
                        <div style={{ display: "flex", gap: 10 }}>
                          {["一句话灵感", "传照片/视频", "哼唱两句", "粘贴歌词", "多轮对话改局部"].map((tag) => (
                            <span
                              key={tag}
                              style={{
                                padding: "6px 14px",
                                borderRadius: 8,
                                background: "rgba(15,23,42,0.8)",
                                border: "1px solid rgba(56,189,248,0.5)",
                                fontSize: 20,
                                fontWeight: 700,
                                color: "#F0F9FF",
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Live Audio Playback Strip when playing real MELO songs */}
                {isDemoPlaying && (
                  <div
                    style={{
                      marginTop: 18,
                      padding: "14px 26px",
                      borderRadius: 14,
                      background: "rgba(245,158,11,0.12)",
                      border: "1.5px solid rgba(245,158,11,0.6)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <Img
                        src={staticFile(isGuofengPlaying ? "brand/cover-shanhai.jpg" : "brand/cover-save-the-seat.jpg")}
                        style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }}
                      />
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#FEF3C7" }}>
                          {isGuofengPlaying ? "《山海》· MELO 真实成品直出（无后期修音）" : "《真夜中》· MELO 日语 City-Pop 实录"}
                        </div>
                        <div style={{ fontSize: 17, color: "#FDE68A" }}>
                          {isGuofengPlaying ? "“山在身后，海在眼前，两种乡愁住进同一片天”" : "多语种人声咬字与乐器动态混音实听对比"}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontFamily: "'Menlo', monospace", fontSize: 22, fontWeight: 800, color: "#FBBF24" }}>
                      ▶ PLAYING REAL AUDIO
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= ACT 4: TACTICAL DOSSIER DUEL & MVP VERDICT ================= */}
      {act === "duel" && (
        <AbsoluteFill style={{ padding: "95px 80px 135px" }}>
          {(() => {
            const pDuel = spring({ frame: frame - fDuel, fps, config: { damping: 14, stiffness: 130 } });
            const pMvp = spring({ frame: frame - fMvp, fps, config: { damping: 12, stiffness: 155 } });
            const rows = [
              { axis: "使用入口", suno: "仅海外网页/App，需特殊网络", melo: "微信小程序 + App + PC 全端无阉割" },
              { axis: "最新体验门槛", suno: "v6.1 锁美元会员，免费仅 v6-mini", melo: "每日自动重置免费积分 · 月卡仅 ¥58" },
              { axis: "工程交付", suno: "基础分轨，改局部偏抽卡", melo: "多轮对话局部改 · 最高 12 分轨 WAV + MIDI · 8 分钟" },
              { axis: "版权与发行", suno: "海外协议，国内确权链路长", melo: "纯国产合规 · 直发 QQ/网易云/汽水/抖音/B站" },
            ];

            return (
              <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: pDuel }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 20, color: "#38BDF8", fontFamily: "'Menlo', monospace", letterSpacing: 3 }}>
                      TACTICAL COMPARISON // 核心硬核参数对账
                    </div>
                    <div style={{ fontSize: 56, fontWeight: 900, marginTop: 4 }}>
                      Suno v6.1 vs <span style={{ color: "#FBBF24" }}>MELO 音乐</span>
                    </div>
                  </div>
                  {frame >= fMvp && (
                    <div
                      style={{
                        padding: "14px 28px",
                        borderRadius: 16,
                        background: "linear-gradient(135deg, #F59E0B, #EA580C)",
                        boxShadow: "0 14px 40px rgba(245,158,11,0.45)",
                        transform: `scale(${0.85 + 0.15 * pMvp})`,
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                      }}
                    >
                      <span style={{ fontSize: 38, fontWeight: 900, color: "#FFF" }}>MVP</span>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#FEF3C7", lineHeight: 1.2 }}>
                        国内六边形战士
                        <br />
                        闭眼首选 MELO
                      </div>
                    </div>
                  )}
                </div>

                {/* Clean Dark Studio Matrix */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 18 }}>
                  {rows.map((r, i) => {
                    const pRow = spring({ frame: frame - (fDuel + i * 7), fps, config: { damping: 16 } });
                    return (
                      <div
                        key={r.axis}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "220px 1fr 1.25fr",
                          gap: 18,
                          alignItems: "center",
                          padding: "20px 26px",
                          borderRadius: 16,
                          background: "rgba(15,23,42,0.84)",
                          border: "1px solid rgba(148,163,184,0.22)",
                          transform: `translateX(${(1 - pRow) * 24}px)`,
                          opacity: pRow,
                        }}
                      >
                        <div style={{ fontSize: 25, fontWeight: 800, color: "#94A3B8" }}>{r.axis}</div>
                        <div style={{ fontSize: 24, color: "#CBD5E1" }}>{r.suno}</div>
                        <div
                          style={{
                            fontSize: 26,
                            fontWeight: 800,
                            color: "#FEF3C7",
                            padding: "10px 18px",
                            borderRadius: 12,
                            background: "rgba(56,189,248,0.14)",
                            border: "1px solid rgba(56,189,248,0.45)",
                          }}
                        >
                          ✓ {r.melo}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Official Release Platforms Bar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 26px",
                    borderRadius: 14,
                    background: "rgba(30,41,59,0.65)",
                    border: "1px solid rgba(245,158,11,0.35)",
                    fontSize: 22,
                    color: "#E2E8F0",
                  }}
                >
                  <span style={{ color: "#FBBF24", fontWeight: 800 }}>会员完整商用发行直通：</span>
                  <span>QQ 音乐 · 汽水音乐 · 网易云音乐 · 酷狗 · 酷我 · 番茄音乐 · 抖音/B站/小红书/视频号</span>
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= ACT 5: OFFICIAL HERO OUTRO WITH HD SIAMESE CAT ================= */}
      {act === "outro" && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {(() => {
            const pOut = spring({ frame: frame - fOutro, fps, config: { damping: 13, stiffness: 120 } });
            return (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 60,
                  transform: `scale(${0.9 + 0.1 * pOut})`,
                  opacity: pOut,
                  marginBottom: 70,
                }}
              >
                <div
                  style={{
                    width: 340,
                    height: 340,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(245,158,11,0.32) 0%, rgba(56,189,248,0.12) 55%, rgba(7,10,18,0) 75%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Img
                    src={staticFile("brand/cat-front-cutout.png")}
                    style={{
                      width: 310,
                      height: 310,
                      objectFit: "contain",
                      transform: `translateY(${Math.sin(frame * 0.16) * 8}px)`,
                      filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.7))",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <Img src={staticFile("brand/logo-melo.png")} style={{ width: 72, height: 72, borderRadius: 18 }} />
                    <span style={{ fontSize: 64, fontWeight: 900, letterSpacing: 1 }}>MELO 音乐</span>
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 700, color: "#38BDF8" }}>
                    万物皆可成音乐 · 把生活翻译成歌
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      padding: "16px 30px",
                      borderRadius: 14,
                      background: "linear-gradient(90deg, #22C55E, #16A34A)",
                      fontSize: 30,
                      fontWeight: 800,
                      color: "#FFF",
                      display: "inline-block",
                      width: "fit-content",
                      boxShadow: "0 12px 32px rgba(34,197,94,0.38)",
                    }}
                  >
                    微信搜索小程序「MELO音乐」每日免费领积分
                  </div>
                  <div style={{ fontSize: 22, color: "#94A3B8" }}>
                    App Store / 安卓应用商店 / PC 端 h.51melo.com 全端同步
                  </div>
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* ================= AUDIO ARCHITECTURE ================= */}
      {/* 1. Custom Dark Tactical Electronic Beat (looped seamlessly with dynamic ducking) */}
      <Audio src={staticFile("sfx/tactical_bgm.wav")} loop volume={bgmVolume} />

      {/* 2. Tactile Beat-Synced SFX (zero harsh static) */}
      <Sequence from={fPaywall} durationInFrames={20}>
        <Audio src={staticFile("sfx/sub_drop.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={fDrop} durationInFrames={20}>
        <Audio src={staticFile("sfx/sub_drop.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={fMixer} durationInFrames={16}>
        <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={fMvp} durationInFrames={18}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.42} />
      </Sequence>

      {/* 3. Real MELO Audio Showcase A: Guofeng 《山海》Chorus (starts at 53.5s) */}
      <Sequence from={fGuofengDemoStart} durationInFrames={Math.max(12, fGuofengDemoEnd - fGuofengDemoStart)}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(53.5 * fps)}
          volume={(f) => {
            const len = Math.max(12, fGuofengDemoEnd - fGuofengDemoStart);
            const fadeIn = interpolate(f, [0, 8], [0, 0.92], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [len - 10, len], [0.92, 0], { extrapolateLeft: "clamp" });
            return Math.min(fadeIn, fadeOut);
          }}
        />
      </Sequence>

      {/* 4. Real MELO Audio Showcase B: Japanese City-Pop 《真夜中》Chorus (starts at 51.0s) */}
      <Sequence from={fCitypopDemoStart} durationInFrames={Math.max(12, fCitypopDemoEnd - fCitypopDemoStart)}>
        <Audio
          src={staticFile("music/mayonaka.m4a")}
          startFrom={Math.round(51.0 * fps)}
          volume={(f) => {
            const len = Math.max(12, fCitypopDemoEnd - fCitypopDemoStart);
            const fadeIn = interpolate(f, [0, 8], [0, 0.92], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [len - 10, len], [0.92, 0], { extrapolateLeft: "clamp" });
            return Math.min(fadeIn, fadeOut);
          }}
        />
      </Sequence>

      {/* 5. Seed-TTS 3.0 Short-Cue Narration */}
      {episode.cues.map((cue) => (
        <Sequence key={cue.id} from={cue.startFrame} durationInFrames={cue.totalFrames}>
          <Audio src={staticFile(cue.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      {/* Clean Balanced Subtitle */}
      <BalancedSubtitle cues={episode.cues} frame={frame} variant="tactical" maxCharsPerLine={24} bottomOffset={34} />
    </AbsoluteFill>
  );
};
