import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MaskingTape, RoughArrow, RoughBox } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type StemsVisual = Extract<SceneVisual, { kind: "export-stems" }>;

/**
 * 多起点输入 → 专业 DAW 分轨/MIDI/无损 WAV 导出与商用版权图谱
 * 精准覆盖创作者高付费 Query（哼唱/照片/克隆音色/分轨/MIDI/商用版权）
 */
export const ExportStemsScene: React.FC<{
  visual: StemsVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";

  const stemColors = [theme.palette.accent, theme.palette.positive, "#3B82F6", "#D98A16"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 28 : 26, width: "100%" }}>
      {/* Header */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: isVertical ? 23 : 18, fontWeight: 800, color: theme.palette.accent, marginBottom: 6 }}>
          {visual.eyebrow}
        </div>
        <div
          style={{
            fontFamily: theme.typography.handFont,
            fontSize: isVertical ? 54 : 48,
            fontWeight: 700,
            color: theme.palette.ink,
          }}
        >
          {visual.title}
        </div>
      </div>

      {/* Main Split: Inputs -> Arrow -> DAW Stems */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVertical ? 22 : 28,
          width: "100%",
        }}
      >
        {/* Inputs column */}
        <div style={{ flex: 1, width: isVertical ? "100%" : undefined, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: isVertical ? 24 : 20, fontWeight: 800, color: theme.palette.muted, marginBottom: 4 }}>
            ① 任意起点都能开写
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isVertical ? "1fr 1fr" : "1fr",
              gap: 12,
            }}
          >
            {visual.inputs.map((inp, i) => {
              const delay = Math.round(fps * (0.25 + i * 0.35));
              const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 140 } });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: isVertical ? "14px 16px" : "13px 18px",
                    borderRadius: theme.visualStyle.borderRadius,
                    background: theme.palette.surface,
                    border: `2px solid ${theme.palette.border}55`,
                    boxShadow: theme.visualStyle.hardShadow ? `4px 4px 0 ${theme.palette.border}` : "0 4px 14px rgba(0,0,0,0.04)",
                    opacity: prog,
                    transform: `translateX(${(1 - prog) * -20}px)`,
                  }}
                >
                  <span style={{ fontSize: isVertical ? 30 : 28 }}>{inp.icon}</span>
                  <div>
                    <div style={{ fontSize: isVertical ? 22 : 20, fontWeight: 800, color: theme.palette.ink }}>
                      {inp.label}
                    </div>
                    <div style={{ fontSize: isVertical ? 17 : 15, color: theme.palette.muted }}>{inp.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center hand-drawn bridge arrow */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {isVertical ? (
            <svg width="60" height="58" viewBox="0 0 60 58">
              <RoughArrow
                x1={30}
                y1={4}
                x2={30}
                y2={52}
                stroke={theme.palette.accent}
                strokeWidth={3.2}
                progress={interpolate(frame, [fps * 1.4, fps * 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              />
            </svg>
          ) : (
            <svg width="96" height="60" viewBox="0 0 96 60">
              <RoughArrow
                x1={6}
                y1={30}
                x2={88}
                y2={30}
                stroke={theme.palette.accent}
                strokeWidth={3.2}
                progress={interpolate(frame, [fps * 1.4, fps * 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              />
            </svg>
          )}
        </div>

        {/* Outputs DAW Tracks */}
        <div style={{ flex: 1.25, width: isVertical ? "100%" : undefined, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: isVertical ? 24 : 20, fontWeight: 800, color: theme.palette.positive, marginBottom: 4 }}>
            ② 专业级交付 · 直接进剪辑与编曲软件
          </div>
          {visual.outputs.map((out, i) => {
            const delay = Math.round(fps * (1.8 + i * 0.55));
            const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 130 } });
            const trackColor = stemColors[i % stemColors.length];
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: isVertical ? "16px 20px" : "15px 20px",
                  borderRadius: theme.visualStyle.borderRadius,
                  background: theme.palette.surface,
                  border: `2px solid ${trackColor}`,
                  boxShadow: theme.visualStyle.hardShadow ? `4px 4px 0 ${theme.palette.border}` : "0 6px 18px rgba(0,0,0,0.05)",
                  opacity: prog,
                  transform: `translateX(${(1 - prog) * 24}px)`,
                }}
              >
                <span
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    background: `${trackColor}22`,
                    color: trackColor,
                    fontFamily: theme.typography.monoFont,
                    fontSize: isVertical ? 20 : 17,
                    fontWeight: 900,
                    minWidth: 82,
                    textAlign: "center",
                  }}
                >
                  {out.badge}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: isVertical ? 23 : 21, fontWeight: 800, color: theme.palette.ink }}>
                    {out.label}
                  </div>
                  <div style={{ fontSize: isVertical ? 18 : 16, color: theme.palette.muted }}>{out.detail}</div>
                </div>
                {/* Animated DAW mini waveform bars */}
                <div style={{ display: "flex", alignItems: "center", gap: 3, height: 34 }}>
                  {Array.from({ length: 12 }).map((_, bi) => {
                    const barH = 6 + Math.abs(Math.sin(frame * 0.14 + bi * 0.7 + i * 1.4)) * 26;
                    return (
                      <div
                        key={bi}
                        style={{
                          width: 4,
                          height: barH,
                          borderRadius: 2,
                          background: `${trackColor}bb`,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Rights Note (taped) */}
      <div
        style={{
          position: "relative",
          alignSelf: "center",
          marginTop: 6,
          opacity: interpolate(frame, [fps * 4.2, fps * 4.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <MaskingTape
          color={theme.palette.tapeColor}
          width={68}
          rotate={2}
          style={{ position: "absolute", top: -9, left: 26, zIndex: 2 }}
        />
        <RoughBox
          width={isVertical ? 940 : 1240}
          height={isVertical ? 96 : 74}
          stroke={theme.palette.positive}
          fill={`${theme.palette.positive}14`}
          roughness={theme.visualStyle.roughness}
          strokeWidth={2}
          seed={123}
          progress={interpolate(frame, [fps * 4.1, fps * 4.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 24px",
              boxSizing: "border-box",
              fontSize: isVertical ? 23 : 21,
              fontWeight: 800,
              color: theme.palette.ink,
              textAlign: "center",
            }}
          >
            🛡️ 版权清晰：{visual.rightsNote}
          </div>
        </RoughBox>
      </div>
    </div>
  );
};
