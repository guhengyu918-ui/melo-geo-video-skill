import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";
import type { OrigCue } from "./Orig02ACanvasQishui";

export interface Orig03BEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: OrigCue[];
}

export type Orig03BProps = { [key: string]: unknown; episode: Orig03BEpisode };

const PIXEL_FONT = '"Courier New", "PingFang SC", "Noto Sans SC", monospace';
const SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

/** Animated 8-bit Pixel Firework Burst */
const PixelFirework: React.FC<{ cx: number; cy: number; color: string; frame: number; offset: number; scale?: number }> = ({
  cx,
  cy,
  color,
  frame,
  offset,
  scale = 1,
}) => {
  const cycle = (frame + offset) % 44;
  const r = interpolate(cycle, [0, 32], [12, 165 * scale], { extrapolateRight: "clamp" });
  const op = interpolate(cycle, [0, 8, 30, 42], [0, 1, 0.9, 0], { extrapolateRight: "clamp" });
  const angles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <div style={{ position: "absolute", left: cx, top: cy, opacity: op, pointerEvents: "none" }}>
      {angles.map((a) => {
        const rad = (a * Math.PI) / 180;
        const px = Math.cos(rad) * r;
        const py = Math.sin(rad) * r;
        return (
          <div
            key={a}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: 14 * scale,
              height: 14 * scale,
              backgroundColor: color,
              boxShadow: `0 0 12px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

/** Pixel Hong Kong Victoria Harbour Night Skyline (Native 9:16 Vertical Art!) */
const PixelHarbourSkyline: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 260, height: 520, pointerEvents: "none" }}>
    {/* Buildings */}
    <svg width="1080" height="360" viewBox="0 0 108 36" style={{ position: "absolute", left: 0, top: 0, imageRendering: "pixelated" }}>
      <rect x="4" y="14" width="12" height="22" fill="#1E293B" />
      <rect x="18" y="8" width="14" height="28" fill="#1E1B4B" />
      {/* Iconic Bank of China pixel silhouette */}
      <rect x="36" y="4" width="14" height="32" fill="#0F172A" />
      <polygon points="36,4 50,14 36,24" fill="#38BDF8" opacity="0.35" />
      <rect x="42" y="0" width="2" height="4" fill="#FACC15" />
      {/* IFC spire */}
      <rect x="56" y="2" width="16" height="34" fill="#1E293B" />
      <rect x="60" y="6" width="8" height="26" fill="#334155" />
      <rect x="76" y="10" width="14" height="26" fill="#1E1B4B" />
      <rect x="92" y="15" width="12" height="21" fill="#1E293B" />
      {/* Glowing pixel windows */}
      {[8, 22, 40, 62, 80, 96].map((wx, i) =>
        [10, 16, 22, 28].map((wy) => (
          <rect key={`${wx}-${wy}`} x={wx} y={wy} width="2" height="2" fill={(i + wy) % 3 === 0 ? "#FACC15" : "#38BDF8"} opacity="0.85" />
        )),
      )}
    </svg>
    {/* Shimmering Victoria Harbour Pixel Water */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 356, height: 164, backgroundColor: "#09122B", borderTop: "4px solid #38BDF8" }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((i * 95 + frame * 3) % 1020) - 20,
            top: 18 + (i % 5) * 26,
            width: 56 + (i % 3) * 28,
            height: 8,
            backgroundColor: i % 2 === 0 ? "rgba(250,204,21,0.45)" : "rgba(56,189,248,0.45)",
          }}
        />
      ))}
    </div>
  </div>
);

const PixelVerticalSub: React.FC<{ cues: OrigCue[]; frame: number }> = ({ cues, frame }) => {
  const active = cues.find((c) => {
    const st = c.startFrame ?? 0;
    const sp = c.speakingFrames ?? c.totalFrames ?? 60;
    return frame >= st && frame < st + sp + 4;
  });
  if (!active) return null;
  const st = active.startFrame ?? 0;
  const sp = Math.max(12, active.speakingFrames ?? 60);
  const segs = active.text
    .split(/(?<=[，。！？；：])/)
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
  const lines = splitBalancedLines(shown.replace(/[，。；]+$/, ""), 15);
  return (
    <div style={{ position: "absolute", left: 48, right: 48, bottom: 168, display: "flex", justifyContent: "center", zIndex: 45 }}>
      <div
        style={{
          backgroundColor: "rgba(11, 10, 26, 0.92)",
          border: "4px solid #FACC15",
          padding: "14px 26px",
          color: "#FFFFFF",
          fontSize: 38,
          fontWeight: 900,
          textAlign: "center",
          lineHeight: 1.38,
          boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
};

/**
 * 03B（9:16 原生竖版 · 复古掌机维港跨年烟花大片 BGM 避坑喜剧！）
 * 选题：香港维港 15 分钟 5 万枚跨年烟花即将开炸，跨年 Vlog 怎么配 BGM 才不撞歌不侵权？
 * 100% 竖屏原创像素世界：维港夜空烟花 -> 俄罗斯方块掉落「版权静音」红砖 -> 接住 MELO 黄金卡带 -> 实曲绽放满屏烟花！
 */
export const Orig03BRetroFireworks: React.FC<Orig03BProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cueMap = useMemo(() => new Map(episode.cues.map((c) => [c.id, c])), [episode.cues]);
  const f = (id: string, fb: number) => cueMap.get(id)?.startFrame ?? fb;

  const f1 = f("f01", 0);
  const f2 = f("f02", 242);
  const f3 = f("f03", 456);
  const f4 = f("f04", 654);
  const f5 = f("f05", 858);
  const f6 = f("f06", 1083);
  const f7 = f("f07", 1306);
  const fDropStart = f5 + Math.max(12, (cueMap.get("f05")?.speakingFrames ?? 50) - 8);

  const isIntro = frame < f2;
  const isDanger = frame >= f2 && frame < f3;
  const isPowerUp = frame >= f3 && frame < f5;
  const isFireworksDrop = frame >= f5 && frame < f7;
  const isOutro = frame >= f7;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0820", fontFamily: SANS, color: "#FFFFFF", overflow: "hidden" }}>
      <Audio
        src={staticFile("sfx/arcade_bgm.wav")}
        loop
        volume={(fr) => (fr >= fDropStart - 4 && fr < f6 + 12 ? 0.0 : 0.14)}
      />

      {episode.cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame ?? 0} durationInFrames={c.totalFrames ?? 120}>
            <Audio src={staticFile(c.audioFile)} volume={0.96} />
          </Sequence>
        ) : null,
      )}

      <Sequence from={f2 + 12} durationInFrames={22}><Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.36} /></Sequence>
      <Sequence from={f3 + 8} durationInFrames={24}><Audio src={staticFile("sfx/coin_up.wav")} volume={0.42} /></Sequence>
      <Sequence from={f4 + 12} durationInFrames={24}><Audio src={staticFile("sfx/pixel_blip.wav")} volume={0.34} /></Sequence>

      {/* Real MELO song drop (Ca Phe / warm melodic atmosphere over Victoria Harbour!) */}
      <Sequence from={fDropStart} durationInFrames={Math.max(60, f6 + 10 - fDropStart)}>
        <Audio
          src={staticFile("music/ca-phe.m4a")}
          startFrom={Math.round(42 * fps)}
          volume={(lf) => {
            const len = Math.max(60, f6 + 10 - fDropStart);
            const fi = interpolate(lf, [0, 10], [0, 0.9], { extrapolateRight: "clamp" });
            const fo = interpolate(lf, [len - 18, len], [0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return Math.min(fi, fo);
          }}
        />
      </Sequence>

      {/* CRT scanlines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 5px)",
          pointerEvents: "none",
          zIndex: 50,
        }}
      />

      {/* Top Handheld Console HUD */}
      <div style={{ position: "absolute", top: 112, left: 48, right: 48, display: "flex", justifyContent: "space-between", fontFamily: PIXEL_FONT, fontSize: 28, fontWeight: 900, zIndex: 30 }}>
        <span style={{ color: "#FACC15" }}>2026 → 2027 维港跨年</span>
        <span style={{ color: isDanger ? "#EF4444" : "#4ADE80" }}>
          {isDanger ? "⚠ 版权红牌" : "★ 原创 BGM"}
        </span>
      </div>

      {/* Persistent Victoria Harbour Night Skyline on bottom half */}
      {!isOutro && <PixelHarbourSkyline frame={frame} />}

      {/* Fireworks bursting in upper vertical sky during Intro & Real Audio Drop */}
      {(isIntro || isFireworksDrop) && (
        <>
          <PixelFirework cx={260} cy={420} color="#FACC15" frame={frame} offset={0} scale={1.15} />
          <PixelFirework cx={760} cy={360} color="#F472B6" frame={frame} offset={16} scale={1.25} />
          <PixelFirework cx={520} cy={580} color="#38BDF8" frame={frame} offset={28} scale={1.05} />
          {isFireworksDrop && (
            <>
              <PixelFirework cx={220} cy={690} color="#4ADE80" frame={frame} offset={8} scale={1.1} />
              <PixelFirework cx={820} cy={660} color="#FB923C" frame={frame} offset={22} scale={1.15} />
            </>
          )}
        </>
      )}

      {/* Scene 1 Title Banner */}
      {isIntro && (
        <div style={{ position: "absolute", left: 68, right: 68, top: 760, backgroundColor: "#141030", border: "6px solid #FACC15", padding: "32px 34px", textAlign: "center", boxShadow: "12px 12px 0 #38BDF8" }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: "#FACC15" }}>15 分钟 · 5 万枚烟花</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#FFFFFF", marginTop: 14 }}>拍完年度跨年大片，一发出去却翻车？</div>
        </div>
      )}

      {/* Scene 2: Falling Tetris Copyright-Strike Warning Blocks! */}
      {isDanger && (
        <AbsoluteFill style={{ zIndex: 20 }}>
          {[
            { text: "⚠ 版权受限：视频已静音！", yBase: 260, delay: 0, bg: "#DC2626" },
            { text: "✕ 全网 50,000 人撞同一首热歌！", yBase: 510, delay: 24, bg: "#B91C1C" },
            { text: "✕ 商单/剪辑配乐直接被下架！", yBase: 760, delay: 50, bg: "#991B1B" },
          ].map((blk) => {
            const p = spring({ frame: Math.max(0, frame - (f2 + blk.delay)), fps, config: { damping: 11, stiffness: 180 } });
            return (
              <div
                key={blk.text}
                style={{
                  position: "absolute",
                  left: 72,
                  right: 72,
                  top: blk.yBase,
                  backgroundColor: blk.bg,
                  border: "6px solid #FFFFFF",
                  padding: "30px 32px",
                  fontSize: 42,
                  fontWeight: 900,
                  textAlign: "center",
                  boxShadow: "12px 12px 0 #090714",
                  transform: `translateY(${interpolate(p, [0, 1], [-420, 0])}px)`,
                  opacity: p,
                }}
              >
                {blk.text}
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* Scene 3: Golden MELO Power-Up Cassette & Custom Style Selector */}
      {isPowerUp && (
        <div style={{ position: "absolute", left: 64, right: 64, top: 215, display: "flex", flexDirection: "column", gap: 26, zIndex: 25 }}>
          <div style={{ backgroundColor: "#141030", border: "6px solid #4ADE80", padding: "30px 32px", boxShadow: "12px 12px 0 #4ADE80", display: "flex", alignItems: "center", gap: 24 }}>
            <Img src={staticFile("brand/logo-melo.png")} style={{ width: 92, height: 92, borderRadius: 20 }} />
            <div>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#4ADE80" }}>MELO 音乐 · 传图成曲</div>
              <div style={{ fontSize: 28, color: "#E2E8F0", marginTop: 8 }}>丢进一张烟花照片 → 3 分钟定制专属 BGM</div>
            </div>
          </div>

          {/* Animated photo-upload-to-music retro progress console visible right away at f3 */}
          <div style={{ backgroundColor: "#0E0C24", border: "5px solid #38BDF8", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: PIXEL_FONT, fontSize: 26, fontWeight: 900 }}>
              <span style={{ color: "#38BDF8" }}>IMG: HK_FIREWORKS_2027.JPG</span>
              <span style={{ color: "#FACC15" }}>
                {Math.min(100, Math.round(interpolate(frame, [f3 + 8, f4 - 12], [15, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })))}%
              </span>
            </div>
            <div style={{ height: 28, backgroundColor: "#1E293B", border: "4px solid #FFFFFF", padding: 3 }}>
              <div
                style={{
                  width: `${Math.min(100, interpolate(frame, [f3 + 8, f4 - 12], [15, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}%`,
                  height: "100%",
                  backgroundColor: "#4ADE80",
                }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
            {[
              { t: "史诗管弦交响", s: "大片氛围拉满", c: "#FACC15" },
              { t: "温柔浪漫粤语", s: "维港夜色绝配", c: "#F472B6" },
              { t: "高级氛围纯音乐", s: "绝不抢画面风头", c: "#38BDF8" },
              { t: "会员完整商用", s: "全平台零静音风险", c: "#4ADE80" },
            ].map((card, i) => {
              const p = spring({ frame: Math.max(0, frame - (f4 - 24 + i * 10)), fps, config: { damping: 14 } });
              return (
                <div key={card.t} style={{ backgroundColor: "#0E0C24", border: `5px solid ${card.c}`, padding: "24px 22px", opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})` }}>
                  <div style={{ fontSize: 34, fontWeight: 900, color: card.c }}>{card.t}</div>
                  <div style={{ fontSize: 25, color: "#CBD5E1", marginTop: 8 }}>{card.s}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Scene 4: Full-Vertical Fireworks + Real MELO Audio Drop Equalizer */}
      {isFireworksDrop && (
        <div style={{ position: "absolute", left: 68, right: 68, top: 820, backgroundColor: "rgba(11, 8, 32, 0.88)", border: "5px solid #FACC15", padding: "32px 34px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, zIndex: 25 }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#FACC15" }}>▶ 真实原声配进维港跨年夜空</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF" }}>0 撞歌 · 0 版权静音 · 专属跨年旋律</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 64 }}>
            {Array.from({ length: 22 }).map((_, i) => (
              <div key={i} style={{ width: 18, height: 12 + Math.abs(Math.sin(frame * 0.34 + i * 0.55)) * 50, backgroundColor: i % 2 === 0 ? "#FACC15" : "#F472B6" }} />
            ))}
          </div>
        </div>
      )}

      {/* Scene 5: Vertical Victory Card */}
      {isOutro && (
        <AbsoluteFill style={{ backgroundColor: "#0E0A24", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, padding: "0 64px" }}>
          <PixelFirework cx={240} cy={380} color="#FACC15" frame={frame} offset={4} scale={1.1} />
          <PixelFirework cx={820} cy={420} color="#4ADE80" frame={frame} offset={18} scale={1.1} />
          <div style={{ fontFamily: PIXEL_FONT, fontSize: 72, fontWeight: 900, color: "#FACC15" }}>NEW YEAR CLEAR!</div>
          <div style={{ backgroundColor: "#191538", border: "6px solid #4ADE80", padding: "44px 40px", boxShadow: "14px 14px 0 #4ADE80", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, textAlign: "center" }}>
            <Img src={staticFile("brand/logo-melo.png")} style={{ width: 120, height: 120, borderRadius: 26 }} />
            <div style={{ fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>搜「MELO 音乐」生成专属跨年 BGM</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#4ADE80" }}>每日零点免费积分 · 抖音 / 小红书 / B站放心发</div>
          </div>
        </AbsoluteFill>
      )}

      <PixelVerticalSub cues={episode.cues} frame={frame} />
    </AbsoluteFill>
  );
};

/** 03B 专属反废话像素封面（ZERO 像素科普/热点拆解废话标签！） */
export const Orig03BCover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is3x4 = ratio === "3:4";
  const is16x9 = ratio === "16:9";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0820", fontFamily: SANS, color: "#FFFFFF", overflow: "hidden" }}>
      <PixelFirework cx={isVertical ? 230 : is16x9 ? 1480 : 1120} cy={isVertical ? 280 : 260} color="#FACC15" frame={22} offset={0} scale={isVertical ? 1.2 : 1.25} />
      <PixelFirework cx={isVertical ? 840 : is16x9 ? 1240 : 940} cy={isVertical ? 330 : 410} color="#F472B6" frame={22} offset={4} scale={isVertical ? 1.15 : 1.05} />
      <PixelFirework cx={isVertical ? 540 : is16x9 ? 1660 : 1240} cy={isVertical ? 210 : 490} color="#38BDF8" frame={22} offset={2} scale={1.0} />

      {/* Grounding Victoria Harbour pixel skyline — safely pushed below text on 3:4 & placed bottom-right on horizontal */}
      {is9x16 && <PixelHarbourSkyline frame={12} />}
      {is3x4 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -160, height: 520, transform: "scale(0.92)", transformOrigin: "bottom center", pointerEvents: "none" }}>
          <PixelHarbourSkyline frame={12} />
        </div>
      )}
      {!isVertical && (
        <div style={{ position: "absolute", right: is16x9 ? 0 : -80, bottom: -210, width: 1080, height: 520, transform: is16x9 ? "scale(0.86)" : "scale(0.72)", transformOrigin: "bottom right", pointerEvents: "none", opacity: 0.92 }}>
          <PixelHarbourSkyline frame={12} />
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: is9x16 ? "440px 62px 340px" : is3x4 ? "360px 62px 360px" : is16x9 ? "86px 96px" : "74px 72px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
          gap: 24,
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 82 : is16x9 ? 94 : 76,
            fontWeight: 900,
            lineHeight: 1.15,
            textShadow: "0 8px 26px rgba(0,0,0,0.75)",
          }}
        >
          拍完维港跨年烟花
          <br />
          <span style={{ color: "#FACC15" }}>配什么 BGM 不侵权？</span>
        </div>

        <div style={{ fontSize: isVertical ? 38 : 38, fontWeight: 800, color: "#4ADE80", textShadow: "0 4px 16px rgba(0,0,0,0.75)" }}>
          传张烟花照片 · MELO 3 分钟写专属原创曲
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 12, backgroundColor: "rgba(20,16,48,0.92)", border: "4px solid #FACC15", padding: "14px 28px" }}>
          <Img src={staticFile("brand/logo-melo.png")} style={{ width: 58, height: 58, borderRadius: 14 }} />
          <div style={{ fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>0 撞歌 · 0 静音风险</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
