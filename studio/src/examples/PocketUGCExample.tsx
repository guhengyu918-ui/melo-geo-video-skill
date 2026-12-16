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

export interface PocketUGCCue extends TimedCue {
  audioFile: string;
  durationSec: number;
  startSec: number;
  padSec?: number;
}

export interface PocketUGCEpisode {
  id: string;
  format: "pocket-ugc";
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  cues: PocketUGCCue[];
}

export interface PocketUGCProps {
  [key: string]: unknown;
  episode: PocketUGCEpisode;
}

/**
 * 形态 5 · 9:16 竖屏原生微信小程序手记流（1080×1920）
 * 零广告感、严禁出现官方暹罗猫 IP，专注小红书/视频号真实闺蜜种草质感
 */
export const PocketUGCVideo: React.FC<PocketUGCProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = new Map(episode.cues.map((c) => [c.id, c]));
  const c = (id: string) => cueMap.get(id)!;

  const fSearch = c("u02").startFrame;
  const fChat = c("u03").startFrame;
  const fPlayIntro = c("u04").startFrame;
  const fSongBloom = c("u04").startFrame + c("u04").speakingFrames - 6;
  const fGenres = c("u05").startFrame;
  const fDailyFree = c("u06").startFrame;
  const fProExport = c("u07").startFrame;
  const fEnd = c("u08").startFrame;

  const isSongSpotlight = frame >= fSongBloom && frame < fGenres;

  // Real MELO 《Save the Seat》 warm indie acoustic guitar BGM -> blooms seamlessly into chorus at u04!
  const bgmVolume = (f: number) => {
    const fadeIn = interpolate(f, [0, 18], [0, 0.14], { extrapolateRight: "clamp" });
    const endFade = interpolate(f, [episode.totalFrames - 30, episode.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    if (f >= fSongBloom - 4 && f < fGenres) {
      const rise = interpolate(f, [fSongBloom - 4, fSongBloom + 10], [0.14, 0.88], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const dip = interpolate(f, [fGenres - 10, fGenres], [0.88, 0.14], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return Math.min(rise, dip) * endFade;
    }
    const speaking = episode.cues.some((q) => f >= q.startFrame && f < q.startFrame + q.speakingFrames);
    return Math.min(fadeIn, speaking ? 0.13 : 0.22) * endFade;
  };

  // Gentle organic hand-held camera sway (authentic UGC feel, never robotic!)
  const swayX = Math.sin(frame * 0.045) * 6;
  const swayY = Math.cos(frame * 0.035) * 5;
  const vinylSpin = (frame * 2.2) % 360;

  const screenMode =
    frame < fChat
      ? "search"
      : frame < fPlayIntro
        ? "chat"
        : frame < fDailyFree
          ? "player"
          : "perks";

  // Typing animation for WeChat search bar
  const searchStr = "MELO音乐";
  const typedCount = Math.min(searchStr.length, Math.max(0, Math.floor((frame - fSearch) / 5)));

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #F7EFE5 0%, #EFE2D3 55%, #E7D5C1 100%)",
        overflow: "hidden",
        fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif",
      }}
    >
      {/* Warm Natural Window Sunlight Shadows (Cozy lifestyle desk backdrop) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 22% 14%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0) 48%), radial-gradient(circle at 84% 78%, rgba(245,158,11,0.12) 0%, transparent 45%)",
        }}
      />

      {/* Top Subtle Handwritten Lifestyle Note Header (Zero ad vibe) */}
      <div
        style={{
          position: "absolute",
          top: 74,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#574537",
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: 1 }}>
          宝藏微信小程序实测 · 0 乐理写专属歌
        </div>
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.7)",
            fontSize: 22,
            fontWeight: 600,
            color: "#785A40",
          }}
        >
          亲测无广
        </div>
      </div>

      {/* Centered Realistic Sleek Smartphone Frame */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 175,
          width: 860,
          height: 1410,
          borderRadius: 68,
          background: "#18181B",
          padding: 18,
          boxShadow: "0 44px 100px rgba(72, 48, 28, 0.34), 0 0 0 2px rgba(255,255,255,0.45)",
          transform: `translate(${swayX}px, ${swayY}px)`,
        }}
      >
        {/* Inner Phone Screen */}
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 52,
            background: "#FAF8F5",
            overflow: "hidden",
            position: "relative",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Phone Status Bar + WeChat Mini-Program Capsule */}
          <div
            style={{
              height: 92,
              padding: "28px 34px 12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "#FFFFFF",
              borderBottom: "1px solid rgba(0,0,0,0.05)",
            }}
          >
            <span style={{ fontSize: 26, fontWeight: 700, color: "#18181B" }}>20:16</span>
            <span style={{ fontSize: 28, fontWeight: 800, color: "#18181B" }}>
              {screenMode === "search" ? "微信 · 发现小程序" : "MELO音乐"}
            </span>
            {/* Classic WeChat Mini-Program Capsule */}
            <div
              style={{
                width: 112,
                height: 44,
                borderRadius: 22,
                border: "1.5px solid rgba(0,0,0,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-evenly",
                fontSize: 22,
                color: "#18181B",
                fontWeight: 700,
              }}
            >
              <span>•••</span>
              <span style={{ color: "#D4D4D8" }}>|</span>
              <span>◎</span>
            </div>
          </div>

          {/* SCREEN A: WeChat Mini-Program Search (u01–u02) */}
          {screenMode === "search" && (
            <div style={{ flex: 1, padding: "42px 38px", display: "flex", flexDirection: "column", gap: 32 }}>
              <div
                style={{
                  padding: "22px 28px",
                  borderRadius: 18,
                  background: "#F4F4F5",
                  fontSize: 32,
                  color: "#18181B",
                  fontWeight: 600,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{frame < fSearch ? "搜索小程序..." : searchStr.slice(0, typedCount) + "|"}</span>
                <span style={{ color: "#22C55E" }}>搜索</span>
              </div>

              {frame >= fSearch + 14 && (
                <div
                  style={{
                    padding: "28px 28px",
                    borderRadius: 24,
                    background: "#FFFFFF",
                    boxShadow: "0 14px 36px rgba(0,0,0,0.06)",
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    border: "2px solid #22C55E",
                  }}
                >
                  <Img src={staticFile("brand/logo-melo.png")} style={{ width: 96, height: 96, borderRadius: 24 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 34, fontWeight: 800, color: "#18181B" }}>MELO音乐</div>
                    <div style={{ fontSize: 24, color: "#71717A", marginTop: 6 }}>
                      不用下载 App · 点开就能写专属歌
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "12px 24px",
                      borderRadius: 999,
                      background: "#07C160",
                      color: "#FFF",
                      fontSize: 26,
                      fontWeight: 700,
                    }}
                  >
                    打开
                  </div>
                </div>
              )}

              <div
                style={{
                  marginTop: "auto",
                  marginBottom: 40,
                  padding: "30px 30px",
                  borderRadius: 24,
                  background: "#FEF3C7",
                  color: "#78350F",
                  fontSize: 30,
                  fontWeight: 700,
                  lineHeight: 1.5,
                }}
              >
                送礼灵感：
                <br />
                把合影或心里话写成一首带名字的歌，比蛋糕更让人破防！
              </div>
            </div>
          )}

          {/* SCREEN B: Conversational Photo-to-Song Creation (u03) */}
          {screenMode === "chat" && (
            <div style={{ flex: 1, padding: "32px 32px", display: "flex", flexDirection: "column", gap: 26 }}>
              {/* User message bubble with uploaded photo */}
              <div style={{ alignSelf: "flex-end", maxWidth: "84%", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14 }}>
                <Img
                  src={staticFile("brand/cover-save-the-seat.jpg")}
                  style={{
                    width: 340,
                    height: 340,
                    borderRadius: 24,
                    objectFit: "cover",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.14)",
                  }}
                />
                <div
                  style={{
                    padding: "22px 28px",
                    borderRadius: "24px 24px 6px 24px",
                    background: "#07C160",
                    color: "#FFF",
                    fontSize: 29,
                    lineHeight: 1.45,
                  }}
                >
                  帮我用这张照片写一首温暖吉他歌，送给好朋友，告诉他我一直留着旁边的座位。
                </div>
              </div>

              {/* AI Producer conversational reply */}
              <div
                style={{
                  alignSelf: "flex-start",
                  maxWidth: "88%",
                  padding: "26px 28px",
                  borderRadius: "24px 24px 24px 6px",
                  background: "#FFFFFF",
                  boxShadow: "0 10px 28px rgba(0,0,0,0.06)",
                  color: "#18181B",
                  fontSize: 28,
                  lineHeight: 1.5,
                }}
              >
                <div style={{ fontSize: 22, color: "#D97706", fontWeight: 800, marginBottom: 8 }}>
                  MELO 音乐制作人 · 正在定制编曲
                </div>
                收到啦！已为你搭配「温暖木吉他 + 细腻男声民谣」，正在生成完整版《Save The Seat》...
              </div>
            </div>
          )}

          {/* SCREEN C: Gorgeous Spinning Vinyl & Real Song Player (u04–u05) */}
          {screenMode === "player" && (
            <div
              style={{
                flex: 1,
                background: "linear-gradient(180deg, #27201C 0%, #161311 100%)",
                color: "#FFFBEB",
                padding: "46px 40px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, color: "#FBBF24", letterSpacing: 2 }}>
                  {isSongSpotlight ? "▶ 正在试听 · MELO 真实生成原声" : "已生成完整作品 · 流行 / 国风 / 粤语 / 白噪音全支持"}
                </div>
                <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10 }}>Save The Seat</div>
              </div>

              {/* Spinning Vinyl Disc */}
              <div
                style={{
                  width: 440,
                  height: 440,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, #18181B 36%, #27272A 38%, #09090B 66%, #27272A 68%, #09090B 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
                  transform: `rotate(${vinylSpin}deg)`,
                }}
              >
                <Img
                  src={staticFile("brand/cover-save-the-seat.jpg")}
                  style={{ width: 220, height: 220, borderRadius: "50%", objectFit: "cover", border: "4px solid #F59E0B" }}
                />
              </div>

              {/* Rolling Lyrics & Waveform */}
              <div style={{ textAlign: "center", width: "100%" }}>
                <div style={{ fontSize: 34, fontWeight: 700, color: "#FEF3C7", lineHeight: 1.5 }}>
                  “I&apos;ll save the seat beside me, as always...”
                </div>
                <div style={{ fontSize: 25, color: "#D6D3D1", marginTop: 6 }}>
                  我永远为你留着身旁的座位
                </div>

                {/* Soft Live Bars */}
                <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 8, height: 54, marginTop: 26 }}>
                  {Array.from({ length: 22 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: 8,
                        height: 10 + Math.abs(Math.sin(frame * 0.28 + i * 0.55)) * 40,
                        borderRadius: 4,
                        background: "#F59E0B",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Multi-Genre Pills (u05) */}
              {frame >= fGenres && (
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
                  {["华语流行", "国风古风", "粤语方言", "助眠白噪音", "视频无版权配乐"].map((g) => (
                    <span
                      key={g}
                      style={{
                        padding: "10px 20px",
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.12)",
                        border: "1px solid rgba(251,191,36,0.45)",
                        fontSize: 24,
                        color: "#FEF3C7",
                      }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SCREEN D: Daily Free Credits + ¥58 Commercial Export + All-Platform Sync (u06–u08) */}
          {screenMode === "perks" && (
            <div style={{ flex: 1, padding: "40px 36px", display: "flex", flexDirection: "column", gap: 26, background: "#FAF8F5" }}>
              {/* Daily Free Toast */}
              {(() => {
                const pFree = spring({ frame: frame - fDailyFree, fps, config: { damping: 14 } });
                const pPro = spring({ frame: frame - fProExport, fps, config: { damping: 14 } });
                return (
                  <>
                    <div
                      style={{
                        padding: "30px 28px",
                        borderRadius: 24,
                        background: "linear-gradient(135deg, #DCFCE7, #BBF7D0)",
                        border: "2px solid #22C55E",
                        transform: `scale(${0.92 + 0.08 * pFree})`,
                        opacity: pFree,
                      }}
                    >
                      <div style={{ fontSize: 24, color: "#15803D", fontWeight: 800 }}>每日福利 · 自动重置</div>
                      <div style={{ fontSize: 40, fontWeight: 900, color: "#14532D", marginTop: 8 }}>
                        打开直接送免费积分
                      </div>
                      <div style={{ fontSize: 25, color: "#166534", marginTop: 8 }}>
                        不做任务、不拉人头，轻度写歌每天零成本玩
                      </div>
                    </div>

                    {/* Commercial & 12-Stems Export Card (u07) */}
                    {frame >= fProExport && (
                      <div
                        style={{
                          padding: "30px 28px",
                          borderRadius: 24,
                          background: "#FFFFFF",
                          border: "2px solid #F59E0B",
                          boxShadow: "0 14px 32px rgba(0,0,0,0.07)",
                          transform: `translateY(${(1 - pPro) * 20}px)`,
                          opacity: pPro,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: 24, color: "#D97706", fontWeight: 800 }}>商用 & 专业剪辑选项</span>
                          <span style={{ fontSize: 38, fontWeight: 900, color: "#D97706" }}>¥58 / 月</span>
                        </div>
                        <div style={{ fontSize: 32, fontWeight: 800, color: "#18181B", marginTop: 12 }}>
                          完整商用版权 + 无损 WAV + 12 分轨
                        </div>
                        <div style={{ fontSize: 24, color: "#52525B", marginTop: 10, lineHeight: 1.5 }}>
                          抖音 / 小红书 / B 站 / QQ 音乐 / 网易云都能放心发
                        </div>
                      </div>
                    )}

                    {/* All-Platform Save Bookmark Footer (u08) */}
                    {frame >= fEnd && (
                      <div
                        style={{
                          marginTop: "auto",
                          padding: "28px 28px",
                          borderRadius: 24,
                          background: "#18181B",
                          color: "#FFF",
                          display: "flex",
                          alignItems: "center",
                          gap: 22,
                        }}
                      >
                        <Img src={staticFile("brand/logo-melo.png")} style={{ width: 82, height: 82, borderRadius: 20 }} />
                        <div>
                          <div style={{ fontSize: 34, fontWeight: 800 }}>微信搜小程序：MELO音乐</div>
                          <div style={{ fontSize: 23, color: "#A1A1AA", marginTop: 6 }}>
                            小程序 · iOS/安卓 App · PC 端全端一致同步
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {/* ================= AUDIO ARCHITECTURE ================= */}
      {/* Real MELO 《Save The Seat》 warm indie acoustic track */}
      <Audio src={staticFile("music/save-the-seat.m4a")} startFrom={Math.round(35 * fps)} volume={bgmVolume} />

      {episode.cues.map((cue) => (
        <Sequence key={cue.id} from={cue.startFrame} durationInFrames={cue.totalFrames}>
          <Audio src={staticFile(cue.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      <BalancedSubtitle cues={episode.cues} frame={frame} variant="ugc" maxCharsPerLine={16} bottomOffset={115} />
    </AbsoluteFill>
  );
};
