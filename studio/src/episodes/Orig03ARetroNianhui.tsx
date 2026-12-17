import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BalancedSubtitle } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";
import type { OrigCue } from "./Orig02ACanvasQishui";

export interface Orig03AEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: OrigCue[];
}

export type Orig03AProps = { [key: string]: unknown; episode: Orig03AEpisode };

const PIXEL_FONT = '"Courier New", "PingFang SC", "Noto Sans SC", monospace';
const SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

/** Custom 8-bit Pixel Office Worker (dark eye bags + laptop glow!) */
const PixelWorker: React.FC<{ x: number; y: number; scale?: number; handsUp?: boolean; bob?: number }> = ({
  x,
  y,
  scale = 11,
  handsUp = false,
  bob = 0,
}) => (
  <svg width={12 * scale} height={16 * scale} viewBox="0 0 12 16" style={{ position: "absolute", left: x, top: y + bob, imageRendering: "pixelated" }}>
    <rect x="3" y="0" width="6" height="2" fill="#1E1B4B" />
    <rect x="2" y="1" width="1" height="3" fill="#1E1B4B" />
    <rect x="9" y="1" width="1" height="2" fill="#1E1B4B" />
    <rect x="3" y="2" width="6" height="4" fill="#FDE68A" />
    <rect x="4" y="3" width="1" height="1" fill="#0F172A" />
    <rect x="7" y="3" width="1" height="1" fill="#0F172A" />
    <rect x="4" y="4" width="1" height="0.6" fill="#64748B" />
    <rect x="7" y="4" width="1" height="0.6" fill="#64748B" />
    <rect x="2" y="6" width="8" height="5" fill="#38BDF8" />
    <rect x="5" y="6" width="2" height="5" fill="#F8FAFC" />
    <rect x="5.5" y="7" width="1" height="3" fill="#EF4444" />
    {handsUp ? (
      <>
        <rect x="0" y="3" width="2" height="4" fill="#FDE68A" />
        <rect x="10" y="3" width="2" height="4" fill="#FDE68A" />
      </>
    ) : (
      <>
        <rect x="1" y="7" width="1" height="3" fill="#FDE68A" />
        <rect x="10" y="7" width="1" height="3" fill="#FDE68A" />
      </>
    )}
    <rect x="3" y="11" width="2.5" height="4" fill="#1E293B" />
    <rect x="6.5" y="11" width="2.5" height="4" fill="#1E293B" />
    <rect x="2" y="15" width="3.5" height="1" fill="#0F172A" />
    <rect x="6.5" y="15" width="3.5" height="1" fill="#0F172A" />
  </svg>
);

/** Custom 8-bit Pixel Boss (suit + tie + scowl / shocked mode) */
const PixelBoss: React.FC<{ x: number; y: number; scale?: number; defeated?: boolean; bob?: number }> = ({
  x,
  y,
  scale = 12,
  defeated = false,
  bob = 0,
}) => (
  <svg width={12 * scale} height={16 * scale} viewBox="0 0 12 16" style={{ position: "absolute", left: x, top: y + bob, imageRendering: "pixelated" }}>
    <rect x="3" y="0" width="6" height="2" fill="#475569" />
    <rect x="3" y="2" width="6" height="4" fill="#FED7AA" />
    {defeated ? (
      <>
        <rect x="4" y="3" width="1.5" height="1.5" fill="#FACC15" />
        <rect x="6.5" y="3" width="1.5" height="1.5" fill="#FACC15" />
        <rect x="5" y="5" width="2" height="0.8" fill="#EF4444" />
      </>
    ) : (
      <>
        <rect x="3.5" y="2.5" width="2" height="0.6" fill="#0F172A" />
        <rect x="6.5" y="2.5" width="2" height="0.6" fill="#0F172A" />
        <rect x="4" y="3.2" width="1.2" height="1" fill="#0F172A" />
        <rect x="6.8" y="3.2" width="1.2" height="1" fill="#0F172A" />
      </>
    )}
    <rect x="1.5" y="6" width="9" height="5.5" fill="#1E1B4B" />
    <rect x="5" y="6" width="2" height="4" fill="#FFFFFF" />
    <rect x="5.5" y="6.5" width="1" height="3.5" fill="#DC2626" />
    <rect x="2.5" y="11.5" width="3" height="3.5" fill="#0F172A" />
    <rect x="6.5" y="11.5" width="3" height="3.5" fill="#0F172A" />
  </svg>
);

/**
 * 03A（16:9 横版 · 100% 原创复古像素办公室 RPG 年会反杀喜剧）
 * 选题：2026 公司年会逼打工人出原创节目 + 「电量赤字」「如何呢又能怎」「手搓」年度爆梗
 * 零复用旧样片：全新 22:00 像素工位 -> JRPG 4选1战斗菜单 -> 像素手搓12分轨工作台 -> 激光荧光棒舞台实曲炸场 -> Boss爆金币！
 */
export const Orig03ARetroNianhui: React.FC<Orig03AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = useMemo(() => new Map(episode.cues.map((c) => [c.id, c])), [episode.cues]);
  const f = (id: string, fb: number) => cueMap.get(id)?.startFrame ?? fb;

  const f1 = f("n01", 0);
  const f2 = f("n02", 210);
  const f3 = f("n03", 460);
  const f4 = f("n04", 680);
  const f5 = f("n05", 930);
  const f6 = f("n06", 1145);
  const f7 = f("n07", 1406);
  const f8 = f("n08", 1643);
  const fDropStart = f6 + Math.max(12, (cueMap.get("n06")?.speakingFrames ?? 60) - 8);

  const isOffice = frame < f2;
  const isBattle = frame >= f2 && frame < f4;
  const isStudio = frame >= f4 && frame < f6;
  const isConcert = frame >= f6 && frame < f8;
  const isClear = frame >= f8;
  const isRealAudioDrop = frame >= fDropStart && frame < f7 + 20;

  const bob = Math.sin(frame * 0.25) * 6;
  const blink = Math.floor(frame / 10) % 2 === 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0B1A", fontFamily: SANS, overflow: "hidden", color: "#F8FAFC" }}>
      {/* 8-bit chiptune BGM ducks sharply during the real MELO audio surprise drop! */}
      <Audio
        src={staticFile("sfx/arcade_bgm.wav")}
        loop
        volume={(fr) => (fr >= fDropStart - 4 && fr < f7 + 16 ? 0.0 : 0.14)}
      />

      {episode.cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame ?? 0} durationInFrames={c.totalFrames ?? 120}>
            <Audio src={staticFile(c.audioFile)} volume={0.96} />
          </Sequence>
        ) : null,
      )}

      {/* Arcade SFX hits */}
      <Sequence from={f1 + 48} durationInFrames={20}><Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.38} /></Sequence>
      <Sequence from={f3 + 12} durationInFrames={24}><Audio src={staticFile("sfx/coin_up.wav")} volume={0.42} /></Sequence>
      <Sequence from={f5 + 16} durationInFrames={24}><Audio src={staticFile("sfx/pixel_blip.wav")} volume={0.35} /></Sequence>
      <Sequence from={f7 + 10} durationInFrames={26}><Audio src={staticFile("sfx/coin_up.wav")} volume={0.42} /></Sequence>

      {/* REAL MELO SONG DROP on the Pixel Concert Stage (Shanhai epic rock/folk climax!) */}
      <Sequence from={fDropStart} durationInFrames={Math.max(60, f7 + 18 - fDropStart)}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(53.5 * fps)}
          volume={(lf) => {
            const len = Math.max(60, f7 + 18 - fDropStart);
            const fi = interpolate(lf, [0, 8], [0, 0.92], { extrapolateRight: "clamp" });
            const fo = interpolate(lf, [len - 18, len], [0.92, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
      </Sequence>

      {/* Subtle retro CRT scanlines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 5px)",
          pointerEvents: "none",
          zIndex: 50,
        }}
      />

      {/* TOP RETRO ARCADE HUD */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 48,
          right: 48,
          height: 58,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: PIXEL_FONT,
          fontSize: 26,
          fontWeight: 900,
          zIndex: 30,
        }}
      >
        <div style={{ color: "#FACC15" }}>STAGE 2026 // 年会求生大作战</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ color: isConcert || isClear ? "#4ADE80" : "#F87171" }}>
            打工人电量: {isOffice ? "3% ⚠" : isBattle ? "1% ⚠" : "MAX 100% ⚡"}
          </span>
          <span style={{ color: "#38BDF8" }}>SCORE {isClear ? "99999" : isConcert ? "88800" : isStudio ? "42000" : "00300"}</span>
        </div>
      </div>

      {/* ================= SCENE 1: 22:00 PIXEL OFFICE CUBICLE ================= */}
      {isOffice && (
        <AbsoluteFill style={{ backgroundColor: "#141129" }}>
          {/* Night Office Window with Pixel Skyscrapers */}
          <div style={{ position: "absolute", left: 100, top: 120, width: 820, height: 380, backgroundColor: "#090817", border: "6px solid #475569", overflow: "hidden" }}>
            {[60, 180, 310, 480, 640].map((bx, i) => (
              <div key={bx} style={{ position: "absolute", left: bx, bottom: 0, width: 92, height: 150 + (i % 3) * 65, backgroundColor: "#1E293B" }}>
                {[24, 62, 100].map((wy) => (
                  <div key={wy} style={{ position: "absolute", left: 18, top: wy, width: 20, height: 16, backgroundColor: (i + wy) % 2 === 0 ? "#FDE047" : "#334155" }} />
                ))}
              </div>
            ))}
            <div style={{ position: "absolute", right: 32, top: 24, fontFamily: PIXEL_FONT, fontSize: 32, fontWeight: 900, color: "#F87171" }}>22:00 PM</div>
          </div>

          {/* Pixel Desk & Glowing Monitor */}
          <div style={{ position: "absolute", left: 140, bottom: 200, width: 560, height: 26, backgroundColor: "#92400E", border: "4px solid #451A03" }} />
          <div style={{ position: "absolute", left: 220, bottom: 226, width: 170, height: 118, backgroundColor: "#334155", border: "5px solid #94A3B8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: PIXEL_FONT, fontSize: 22, color: "#38BDF8", fontWeight: 900 }}>PPT_v18.pptx</div>
          </div>
          <PixelWorker x={440} y={640} scale={13} bob={bob * 0.4} />

          {/* Boss Enters from Right with Giant Red [!] */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateX(${interpolate(spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14 } }), [0, 1], [480, 0])}px)`,
            }}
          >
            <PixelBoss x={1360} y={600} scale={14} bob={bob * 0.5} />
            {frame >= 48 && (
              <>
                <div style={{ position: "absolute", left: 1418, top: 470, backgroundColor: "#EF4444", color: "#FFFFFF", fontFamily: PIXEL_FONT, fontSize: 54, fontWeight: 900, padding: "4px 26px", border: "5px solid #FFFFFF" }}>
                  !
                </div>
                <div style={{ position: "absolute", right: 240, top: 220, width: 620, backgroundColor: "#FFFBEB", color: "#0F172A", border: "6px solid #0F172A", boxShadow: "12px 12px 0 #EF4444", padding: "30px 36px", fontSize: 36, fontWeight: 900, lineHeight: 1.4 }}>
                  “明天年会，你们组出个原创歌曲炸场，没问题吧？”
                </div>
              </>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* ================= SCENE 2: CLASSIC JRPG 4-OPTION BOSS BATTLE ================= */}
      {isBattle && (
        <AbsoluteFill style={{ backgroundColor: "#111022" }}>
          {/* Battle Arena Top */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 116, height: 420, backgroundColor: "#1E1B3A", border: "6px solid #E2E8F0", padding: 36 }}>
            {/* Boss HP */}
            <div style={{ position: "absolute", right: 70, top: 36, width: 520 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 900, color: "#FCA5A5" }}>
                <span>KPI 大魔王 BOSS</span><span>LV.99</span>
              </div>
              <div style={{ height: 26, backgroundColor: "#0F172A", border: "4px solid #FFFFFF", marginTop: 10 }}>
                <div style={{ width: "96%", height: "100%", backgroundColor: "#EF4444" }} />
              </div>
            </div>
            <PixelBoss x={1250} y={175} scale={13} bob={bob * 0.7} />

            {/* Worker HP */}
            <div style={{ position: "absolute", left: 70, top: 36, width: 480 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 900, color: "#7DD3FC" }}>
                <span>熬夜打工人</span><span>HP 3/100</span>
              </div>
              <div style={{ height: 26, backgroundColor: "#0F172A", border: "4px solid #FFFFFF", marginTop: 10 }}>
                <div style={{ width: "6%", height: "100%", backgroundColor: "#FACC15" }} />
              </div>
            </div>
            <PixelWorker x={280} y={190} scale={12} handsUp={frame >= f3} bob={bob} />
          </div>

          {/* Classic JRPG 4-Choice Command Box */}
          <div style={{ position: "absolute", left: 100, right: 100, top: 570, height: 330, backgroundColor: "#0B1026", border: "6px solid #FFFFFF", padding: "32px 44px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            {[
              { label: "1. 尬唱《孤勇者》", tag: "社死 -999 HP", active: frame < f2 + 65 },
              { label: "2. 临时请病假", tag: "年终奖归零", active: frame >= f2 + 65 && frame < f2 + 135 },
              { label: "3. 找外包定制写歌", tag: "报价 ¥15,000", active: frame >= f2 + 135 && frame < f3 },
              { label: "4. 用 MELO 音乐现场手搓！", tag: "零乐理 3 分钟绝杀 ★", active: frame >= f3, win: true },
            ].map((opt) => (
              <div
                key={opt.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 28px",
                  border: opt.active ? `5px solid ${opt.win ? "#4ADE80" : "#FACC15"}` : "3px solid #334155",
                  backgroundColor: opt.active ? (opt.win ? "rgba(74,222,128,0.18)" : "rgba(250,204,21,0.12)") : "transparent",
                }}
              >
                <div style={{ fontSize: 32, fontWeight: 900, color: opt.active ? "#FFFFFF" : "#94A3B8" }}>
                  {opt.active && blink ? "▶ " : "  "}{opt.label}
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, color: opt.win ? "#4ADE80" : "#F87171" }}>{opt.tag}</div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* ================= SCENE 3: PIXEL STUDIO SPEEDRUN & 12-STEM EXPORT ================= */}
      {isStudio && (
        <AbsoluteFill style={{ backgroundColor: "#14102C" }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 120, display: "flex", gap: 44, alignItems: "stretch" }}>
            {/* Left: Retro Prompt Terminal */}
            <div style={{ flex: 1.1, backgroundColor: "#0B0E1E", border: "6px solid #38BDF8", padding: "36px 40px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: 730 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <Img src={staticFile("brand/logo-melo.png")} style={{ width: 64, height: 64, borderRadius: 14 }} />
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#FACC15" }}>MELO 音乐 · 手搓打工人神曲</div>
                </div>
                <div style={{ marginTop: 34, padding: "26px 28px", backgroundColor: "#1E293B", border: "4px solid #64748B", fontSize: 32, lineHeight: 1.55, color: "#F8FAFC" }}>
                  &gt; 灵感输入：<br />
                  “把加班、甩锅、如何呢又能怎写成国风摇滚，副歌加高燃唢呐，全员大合唱！”
                </div>
              </div>

              {/* 8-bit generation bar */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: PIXEL_FONT, fontSize: 28, fontWeight: 900, color: "#4ADE80", marginBottom: 14 }}>
                  <span>GENERATING 8-MIN MASTER...</span>
                  <span>{Math.min(100, Math.round(interpolate(frame, [f4 + 10, f5], [12, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })))}%</span>
                </div>
                <div style={{ height: 42, backgroundColor: "#1E293B", border: "5px solid #FFFFFF", padding: 4 }}>
                  <div
                    style={{
                      width: `${Math.min(100, interpolate(frame, [f4 + 10, f5], [12, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}%`,
                      height: "100%",
                      backgroundColor: "#4ADE80",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Right: 12-Stem Pixel Mixer Tracks bursting out */}
            <div style={{ flex: 0.9, backgroundColor: "#0B0E1E", border: "6px solid #FACC15", padding: "34px 36px", height: 730, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: "#FACC15" }}>一键导出最高 12 分轨无损 WAV</div>
              {[
                { name: "01 主唱 Vocals", color: "#F472B6" },
                { name: "02 高燃唢呐 Suona", color: "#FACC15" },
                { name: "03 摇滚电吉他 Guitar", color: "#FB923C" },
                { name: "04 重鼓组 Drums", color: "#38BDF8" },
                { name: "05 全员大合唱 Choir", color: "#4ADE80" },
                { name: "06 纯伴奏 Backing", color: "#A78BFA" },
              ].map((st, idx) => {
                const p = spring({ frame: Math.max(0, frame - (f5 - 20 + idx * 7)), fps, config: { damping: 14 } });
                return (
                  <div key={st.name} style={{ display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [60, 0])}px)` }}>
                    <div style={{ width: 250, fontSize: 25, fontWeight: 800, color: st.color }}>{st.name}</div>
                    <div style={{ flex: 1, height: 30, backgroundColor: "#1E293B", border: "3px solid #475569", display: "flex", alignItems: "center", gap: 4, padding: "0 6px" }}>
                      {Array.from({ length: 18 }).map((_, b) => (
                        <div key={b} style={{ flex: 1, height: 6 + ((b * 7 + idx * 5 + Math.floor(frame / 3)) % 16), backgroundColor: st.color }} />
                      ))}
                    </div>
                  </div>
                );
              })}
              <div style={{ fontSize: 26, fontWeight: 900, color: "#4ADE80", textAlign: "center" }}>直接拷进年会音响全开麦！</div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ================= SCENE 4: PIXEL CONCERT STAGE + REAL MELO SURPRISE DROP ================= */}
      {isConcert && (
        <AbsoluteFill style={{ backgroundColor: "#090714" }}>
          {/* Sweeping Pixel Laser Beams */}
          {[-28, -10, 12, 30].map((ang, i) => (
            <div
              key={ang}
              style={{
                position: "absolute",
                left: 360 + i * 380,
                top: -40,
                width: 90,
                height: 1100,
                background: i % 2 === 0 ? "linear-gradient(180deg, rgba(250,204,21,0.42), transparent)" : "linear-gradient(180deg, rgba(244,114,182,0.42), transparent)",
                transformOrigin: "top center",
                transform: `rotate(${ang + Math.sin(frame * 0.16 + i) * 14}deg)`,
              }}
            />
          ))}

          {/* Giant Stage LED Backdrop */}
          <div style={{ position: "absolute", left: 260, right: 260, top: 120, height: 320, backgroundColor: "#181036", border: "8px solid #FACC15", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: "#FACC15", letterSpacing: "0.1em" }}>
              {isRealAudioDrop ? "▶ 正在播放 · MELO 真实生成高燃原声" : "年会现场 · 灯光就位"}
            </div>
            <div style={{ fontSize: 64, fontWeight: 900, color: "#FFFFFF" }}>打工人全场大合唱！</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 56 }}>
              {Array.from({ length: 28 }).map((_, i) => (
                <div key={i} style={{ width: 18, height: 10 + Math.abs(Math.sin(frame * 0.35 + i * 0.5)) * 44, backgroundColor: i % 2 === 0 ? "#FACC15" : "#4ADE80" }} />
              ))}
            </div>
          </div>

          {/* Worker performing on stage + Defeated Boss throwing coins */}
          <PixelWorker x={720} y={480} scale={14} handsUp bob={Math.abs(Math.sin(frame * 0.35)) * -24} />
          <PixelBoss x={1260} y={500} scale={13} defeated={frame >= f7} bob={bob} />
          {frame >= f7 && (
            <div style={{ position: "absolute", right: 200, top: 430, backgroundColor: "#FACC15", color: "#0F172A", border: "5px solid #FFFFFF", padding: "12px 24px", fontSize: 34, fontWeight: 900 }}>
              BOSS 血条归零 · 年终奖 +100%！
            </div>
          )}

          {/* Roaring Pixel Crowd with Glowsticks at Bottom */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 130, height: 150, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${Math.sin(frame * 0.4 + i) * 14}px)` }}>
                <div style={{ width: 12, height: 48, backgroundColor: i % 3 === 0 ? "#FACC15" : i % 3 === 1 ? "#F472B6" : "#38BDF8", marginBottom: 6 }} />
                <div style={{ width: 52, height: 52, backgroundColor: "#334155", border: "4px solid #94A3B8" }} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* ================= SCENE 5: STAGE CLEAR VICTORY SCREEN ================= */}
      {isClear && (
        <AbsoluteFill style={{ backgroundColor: "#120F26", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
          <div style={{ fontFamily: PIXEL_FONT, fontSize: 78, fontWeight: 900, color: "#FACC15", letterSpacing: "0.08em" }}>STAGE CLEAR!</div>
          <div style={{ display: "flex", alignItems: "center", gap: 28, backgroundColor: "#1E1B3A", border: "6px solid #4ADE80", padding: "36px 56px", boxShadow: "14px 14px 0 #4ADE80" }}>
            <Img src={staticFile("brand/logo-melo.png")} style={{ width: 112, height: 112, borderRadius: 24 }} />
            <div>
              <div style={{ fontSize: 52, fontWeight: 900, color: "#FFFFFF" }}>搜「MELO 音乐」三分钟手搓神曲</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: "#4ADE80", marginTop: 12 }}>每日免费积分 · 12 分轨无损 · 会员月卡 ¥58 完整商用</div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      <BalancedSubtitle cues={episode.cues} frame={frame} variant="arcade" maxCharsPerLine={24} bottomOffset={34} />
    </AbsoluteFill>
  );
};

/** 03A 专属反废话像素封面（ZERO 像素科普/热点拆解废话印章！） */
export const Orig03ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is16x9 = ratio === "16:9";

  return (
    <AbsoluteFill style={{ backgroundColor: "#120F28", fontFamily: SANS, color: "#FFFFFF", overflow: "hidden" }}>
      {/* Pixel Concert Laser Backdrop */}
      <div style={{ position: "absolute", left: "18%", top: -40, width: 140, height: 1400, background: "linear-gradient(180deg, rgba(250,204,21,0.34), transparent)", transform: "rotate(-16deg)" }} />
      <div style={{ position: "absolute", right: "18%", top: -40, width: 140, height: 1400, background: "linear-gradient(180deg, rgba(244,114,182,0.34), transparent)", transform: "rotate(16deg)" }} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: is9x16 ? "210px 56px 260px" : isVertical ? "86px 56px 82px" : is16x9 ? "76px 96px" : "66px 70px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: isVertical ? "center" : "space-between",
          gap: is9x16 ? 88 : isVertical ? 60 : 56,
        }}
      >
        <div style={{ flex: isVertical ? "none" : 1.15, width: isVertical ? "100%" : undefined, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: isVertical ? 84 : is16x9 ? 94 : 76, fontWeight: 900, lineHeight: 1.14, color: "#FFFFFF" }}>
            年会又被逼上台？
            <br />
            <span style={{ color: "#FACC15" }}>我用 MELO 3 分钟</span>
            <br />
            手搓打工人神曲！
          </div>
          <div style={{ fontSize: isVertical ? 36 : 34, fontWeight: 800, color: "#4ADE80" }}>
            零乐理 · 12 分轨纯伴奏直接进音响
          </div>
        </div>

        {/* Custom Pixel RPG VS Box */}
        <div
          style={{
            position: "relative",
            width: isVertical ? 880 : is16x9 ? 660 : 540,
            height: isVertical ? 440 : 500,
            backgroundColor: "#1D1940",
            border: "6px solid #FACC15",
            boxShadow: "14px 14px 0 #4ADE80",
            overflow: "hidden",
          }}
        >
          <PixelWorker x={isVertical ? 140 : 75} y={isVertical ? 140 : 180} scale={isVertical ? 13 : 12} handsUp />
          <PixelBoss x={isVertical ? 540 : 390} y={isVertical ? 130 : 170} scale={isVertical ? 13 : 12} defeated />
          <div style={{ position: "absolute", left: 26, right: 26, top: 24, display: "flex", justifyContent: "space-between", fontFamily: PIXEL_FONT, fontSize: 28, fontWeight: 900 }}>
            <span style={{ color: "#4ADE80" }}>打工人 HP MAX</span>
            <span style={{ color: "#F87171" }}>老板 HP 0</span>
          </div>
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 22, backgroundColor: "#0B0E1E", border: "4px solid #FFFFFF", padding: "12px 20px", fontSize: 26, fontWeight: 900, color: "#FACC15", textAlign: "center" }}>
            ▶ 隐藏技能：MELO 音乐一键写摇滚
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
