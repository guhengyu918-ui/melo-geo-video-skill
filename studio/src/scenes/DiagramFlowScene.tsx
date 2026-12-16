import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MarkerHighlight, RoughArrow, RoughBox } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type DiagramVisual = Extract<SceneVisual, { kind: "diagram-flow" }>;

/**
 * Excalidraw / Rough.js 双轨流程白板图（参考 v1《Agent 被打趴》核心逻辑拆解页）
 * 上轨：传统提示词抽盲盒（红叉死循环）；下轨：MELO 对话制作人迭代流（绿勾精准交付）
 */
export const DiagramFlowScene: React.FC<{
  visual: DiagramVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";

  const renderTrack = (
    label: string,
    badge: string,
    nodes: string[],
    outcome: string,
    tone: "negative" | "positive",
    baseDelaySec: number,
  ) => {
    const color = tone === "positive" ? theme.palette.positive : theme.palette.negative;
    const nodeW = isVertical ? 200 : 285;
    const nodeH = isVertical ? 116 : 112;
    const gap = isVertical ? 24 : 56;
    const totalW = nodes.length * nodeW + (nodes.length - 1) * gap;

    const trackFade = interpolate(frame, [baseDelaySec * fps, (baseDelaySec + 0.35) * fps], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <div
        style={{
          width: "100%",
          background: `${theme.palette.surface}cc`,
          borderRadius: theme.visualStyle.borderRadius + 4,
          border: `2px ${tone === "positive" ? "solid" : "dashed"} ${color}66`,
          padding: isVertical ? "28px 26px" : "26px 36px",
          opacity: trackFade,
          boxShadow: theme.visualStyle.hardShadow ? `5px 5px 0 ${theme.palette.border}` : "0 8px 24px rgba(0,0,0,0.04)",
          boxSizing: "border-box",
        }}
      >
        {/* Track Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                padding: "5px 14px",
                borderRadius: 8,
                background: `${color}22`,
                color,
                fontSize: isVertical ? 22 : 18,
                fontWeight: 800,
              }}
            >
              {badge}
            </span>
            <span style={{ fontSize: isVertical ? 30 : 26, fontWeight: 800, color: theme.palette.ink }}>
              {label}
            </span>
          </div>
          <span
            style={{
              fontFamily: theme.typography.handFont,
              fontSize: isVertical ? 30 : 28,
              color,
              fontWeight: 700,
            }}
          >
            {outcome}
          </span>
        </div>

        {/* Animated Nodes + Hand-drawn Arrows */}
        <div
          style={{
            position: "relative",
            width: "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ position: "relative", width: totalW, height: nodeH, display: "flex", alignItems: "center", gap }}>
            {/* Arrows SVG overlay */}
            <svg
              width={totalW}
              height={nodeH}
              style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
            >
              {nodes.slice(0, -1).map((_, idx) => {
                const startX = (idx + 1) * nodeW + idx * gap + 4;
                const endX = startX + gap - 8;
                const arrowDelay = (baseDelaySec + 0.45 + idx * 0.6) * fps;
                const prog = interpolate(frame, [arrowDelay, arrowDelay + 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <RoughArrow
                    key={idx}
                    x1={startX}
                    y1={nodeH / 2}
                    x2={endX}
                    y2={nodeH / 2}
                    stroke={color}
                    strokeWidth={2.6}
                    roughness={theme.visualStyle.roughness}
                    seed={50 + idx * 11 + (tone === "positive" ? 100 : 0)}
                    progress={prog}
                    dashed={tone === "negative" && idx === nodes.length - 2}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {nodes.map((node, idx) => {
              const nodeDelay = (baseDelaySec + 0.15 + idx * 0.6) * fps;
              const prog = interpolate(frame, [nodeDelay, nodeDelay + 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const isLast = idx === nodes.length - 1;
              return (
                <RoughBox
                  key={idx}
                  width={nodeW}
                  height={nodeH}
                  stroke={isLast ? color : theme.palette.border}
                  fill={isLast ? `${color}18` : theme.palette.surface}
                  roughness={theme.visualStyle.roughness}
                  strokeWidth={isLast ? theme.visualStyle.strokeWidth + 0.7 : theme.visualStyle.strokeWidth}
                  seed={19 + idx * 9 + (tone === "positive" ? 40 : 0)}
                  progress={prog}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      padding: "10px 14px",
                      boxSizing: "border-box",
                      fontSize: isVertical ? 23 : 22,
                      fontWeight: isLast ? 800 : 700,
                      color: isLast ? color : theme.palette.ink,
                      lineHeight: 1.32,
                    }}
                  >
                    {node}
                  </div>
                </RoughBox>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const calloutProg = interpolate(frame, [fps * 5.2, fps * 5.9], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 34 : 26, width: "100%" }}>
      {/* Title */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: isVertical ? 24 : 19, fontWeight: 800, color: theme.palette.accent, marginBottom: 8 }}>
          {visual.eyebrow}
        </div>
        <div
          style={{
            fontFamily: theme.typography.handFont,
            fontSize: isVertical ? 56 : 52,
            fontWeight: 700,
            color: theme.palette.ink,
          }}
        >
          {visual.title}
        </div>
      </div>

      {renderTrack(visual.topTrackLabel, visual.topTrackBadge, visual.topNodes, visual.topOutcome, "negative", 0.25)}
      {renderTrack(visual.bottomTrackLabel, visual.bottomTrackBadge, visual.bottomNodes, visual.bottomOutcome, "positive", 2.6)}

      {/* Key Insight Callout */}
      <div
        style={{
          textAlign: "center",
          fontFamily: theme.typography.handFont,
          fontSize: isVertical ? 38 : 34,
          color: theme.palette.ink,
          opacity: calloutProg,
          transform: `translateY(${(1 - calloutProg) * 14}px)`,
        }}
      >
        <MarkerHighlight color={theme.palette.highlight} progress={calloutProg}>
          {visual.callout}
        </MarkerHighlight>
      </div>
    </div>
  );
};
