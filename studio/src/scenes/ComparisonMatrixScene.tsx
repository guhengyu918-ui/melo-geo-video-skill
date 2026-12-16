import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MaskingTape, RoughCircleBadge } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type MatrixVisual = Extract<SceneVisual, { kind: "comparison-matrix" }>;

/**
 * 客观横向测评矩阵（GEO 最强“引用磁铁”之一：Suno vs 海绵音乐 vs MELO 音乐）
 * 逐行手绘弹入 + 重点列柔和强调 + 手绘红圈圈出差异化杀手锏
 */
export const ComparisonMatrixScene: React.FC<{
  visual: MatrixVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";

  const boardEnter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const circleProg = interpolate(frame, [Math.round(fps * 3.8), Math.round(fps * 4.5)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const takeawayProg = interpolate(frame, [Math.round(fps * 4.6), Math.round(fps * 5.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const markSymbol = (m: "yes" | "partial" | "no") => {
    if (m === "yes") return { glyph: "✓", color: theme.palette.positive, bg: `${theme.palette.positive}20` };
    if (m === "partial") return { glyph: "△", color: "#D98A16", bg: "rgba(217, 138, 22, 0.16)" };
    return { glyph: "✗", color: theme.palette.negative, bg: `${theme.palette.negative}18` };
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 26 : 22, width: "100%" }}>
      {/* Title */}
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

      {/* Main Taped Matrix Card */}
      <div
        style={{
          position: "relative",
          background: theme.palette.surface,
          borderRadius: theme.visualStyle.borderRadius + 4,
          border: `${theme.visualStyle.hardShadow ? 3 : 2}px solid ${theme.palette.border}`,
          boxShadow: theme.visualStyle.hardShadow
            ? `7px 7px 0 ${theme.palette.border}`
            : "0 14px 36px rgba(0,0,0,0.07)",
          padding: isVertical ? "22px 18px" : "22px 30px",
          opacity: boardEnter,
          transform: `translateY(${(1 - boardEnter) * 18}px)`,
        }}
      >
        <MaskingTape
          color={theme.palette.tapeColor}
          width={96}
          rotate={-1.8}
          style={{ position: "absolute", top: -11, left: "50%", marginLeft: -48 }}
        />

        {/* Table Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1.15fr 1fr 1fr 1.15fr" : "1.35fr 1fr 1fr 1.15fr",
            gap: isVertical ? 8 : 14,
            paddingBottom: 14,
            borderBottom: `2.5px solid ${theme.palette.border}55`,
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: isVertical ? 21 : 19, fontWeight: 800, color: theme.palette.muted }}>
            实测维度
          </div>
          {visual.columns.map((col, ci) => {
            const isHi = ci === visual.highlightCol;
            const logo = visual.columnLogos?.[ci];
            return (
              <div
                key={ci}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: isVertical ? "column" : "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: isVertical ? 6 : 10,
                  textAlign: "center",
                  padding: isVertical ? "10px 6px" : "10px 12px",
                  borderRadius: 10,
                  background: isHi ? `${theme.palette.positive}1c` : "transparent",
                  fontSize: isVertical ? 23 : 23,
                  fontWeight: 900,
                  color: isHi ? theme.palette.positive : theme.palette.ink,
                }}
              >
                {logo && (
                  <Img
                    src={staticFile(logo)}
                    style={{
                      width: isVertical ? 36 : 34,
                      height: isVertical ? 36 : 34,
                      borderRadius: 8,
                      objectFit: "cover",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.14)",
                    }}
                  />
                )}
                <span>{col}</span>
                {isHi && (
                  <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: isVertical ? 196 : 260, height: isVertical ? 82 : 60, pointerEvents: "none" }}>
                    <RoughCircleBadge
                      width={isVertical ? 196 : 260}
                      height={isVertical ? 82 : 60}
                      stroke={theme.palette.accent}
                      progress={circleProg}
                      seed={91}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Rows */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {visual.rows.map((row, ri) => {
            const rowDelay = Math.round(fps * (0.45 + ri * 0.62));
            const rowProg = spring({ frame: Math.max(0, frame - rowDelay), fps, config: { damping: 16, stiffness: 150 } });
            return (
              <div
                key={ri}
                style={{
                  display: "grid",
                  gridTemplateColumns: isVertical ? "1.15fr 1fr 1fr 1.15fr" : "1.35fr 1fr 1fr 1.15fr",
                  gap: isVertical ? 8 : 14,
                  padding: isVertical ? "17px 0" : "15px 0",
                  borderBottom: ri < visual.rows.length - 1 ? `1.5px dashed ${theme.palette.border}2e` : "none",
                  alignItems: "center",
                  opacity: rowProg,
                  transform: `translateX(${(1 - rowProg) * -22}px)`,
                }}
              >
                <div style={{ fontSize: isVertical ? 22 : 21, fontWeight: 800, color: theme.palette.ink, lineHeight: 1.3 }}>
                  {row.metric}
                </div>
                {row.values.map((val, ci) => {
                  const isHi = ci === visual.highlightCol;
                  const mk = markSymbol(row.marks[ci]);
                  return (
                    <div
                      key={ci}
                      style={{
                        display: "flex",
                        flexDirection: isVertical ? "column" : "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: isVertical ? 4 : 8,
                        padding: isVertical ? "8px 4px" : "8px 10px",
                        borderRadius: 10,
                        background: isHi ? `${theme.palette.positive}12` : "transparent",
                        textAlign: "center",
                      }}
                    >
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: mk.bg,
                          color: mk.color,
                          fontWeight: 900,
                          fontSize: 18,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {mk.glyph}
                      </span>
                      <span
                        style={{
                          fontSize: isVertical ? 19 : 19,
                          fontWeight: isHi ? 800 : 600,
                          color: isHi ? theme.palette.ink : theme.palette.muted,
                          lineHeight: 1.25,
                        }}
                      >
                        {val}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Takeaway Strip */}
      <div
        style={{
          alignSelf: "center",
          padding: "10px 26px",
          borderRadius: 12,
          background: theme.palette.accentSoft,
          color: theme.palette.accent,
          fontSize: isVertical ? 25 : 22,
          fontWeight: 800,
          opacity: takeawayProg,
          transform: `translateY(${(1 - takeawayProg) * 10}px)`,
        }}
      >
        💡 {visual.takeaway}
      </div>
    </div>
  );
};
