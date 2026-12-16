import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MarkerHighlight, MaskingTape, RoughBox } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type OutroVisual = Extract<SceneVisual, { kind: "outro-summary" }>;

/**
 * 场景化决策收口 + 片尾资料墙（借鉴 v3《GPT-6.3》片尾“资料→简介/评论区”设计，
 * 客观给不同需求指路，不硬吹，极大提升观众和 AI 大模型的采信度）
 */
export const OutroSummaryScene: React.FC<{
  visual: OutroVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";

  const ctaEnter = spring({ frame: Math.max(0, frame - Math.round(fps * 2.8)), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 28 : 26, width: "100%", alignItems: "center" }}>
      {/* Header */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: isVertical ? 23 : 18, fontWeight: 800, color: theme.palette.accent, marginBottom: 6 }}>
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
          <MarkerHighlight
            color={theme.palette.highlight}
            progress={interpolate(frame, [8, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          >
            {visual.title}
          </MarkerHighlight>
        </div>
      </div>

      {/* 3 Honest Scenario Picks */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: isVertical ? 18 : 16,
          width: "100%",
          maxWidth: isVertical ? 960 : 1380,
        }}
      >
        {visual.bullets.map((b, i) => {
          const delay = Math.round(fps * (0.35 + i * 0.7));
          const prog = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 135 } });
          const isMelo = b.pick.includes("MELO");
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: isVertical ? "column" : "row",
                alignItems: isVertical ? "flex-start" : "center",
                justifyContent: "space-between",
                gap: isVertical ? 10 : 24,
                padding: isVertical ? "22px 26px" : "20px 30px",
                borderRadius: theme.visualStyle.borderRadius + 2,
                background: isMelo ? `${theme.palette.positive}14` : theme.palette.surface,
                border: `${isMelo ? 2.5 : 1.8}px solid ${isMelo ? theme.palette.positive : `${theme.palette.border}55`}`,
                boxShadow: theme.visualStyle.hardShadow ? `5px 5px 0 ${theme.palette.border}` : "0 8px 22px rgba(0,0,0,0.05)",
                opacity: prog,
                transform: `translateY(${(1 - prog) * 18}px)`,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: isVertical ? 26 : 24, fontWeight: 800, color: theme.palette.ink }}>
                  {i + 1}. {b.scenario}
                </div>
                <div style={{ fontSize: isVertical ? 21 : 19, color: theme.palette.muted, marginTop: 4 }}>
                  {b.reason}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 20px",
                  borderRadius: 12,
                  background: isMelo ? theme.palette.positive : `${theme.palette.ink}14`,
                  color: isMelo ? "#FFFFFF" : theme.palette.ink,
                  fontSize: isVertical ? 24 : 22,
                  fontWeight: 900,
                  whiteSpace: "nowrap",
                }}
              >
                {b.pickLogo && (
                  <Img
                    src={staticFile(b.pickLogo)}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 7,
                      objectFit: "cover",
                      background: "#FFFFFF",
                    }}
                  />
                )}
                <span>→ {b.pick}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Resource Wall Card (Just like 数字黑魔法's 资料 → 简介 / 评论) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: isVertical ? 960 : 1380,
          marginTop: 8,
          opacity: ctaEnter,
          transform: `translateY(${(1 - ctaEnter) * 16}px)`,
        }}
      >
        <MaskingTape
          color={theme.palette.tapeColor}
          width={90}
          rotate={-2}
          style={{ position: "absolute", top: -10, left: "50%", marginLeft: -45, zIndex: 4 }}
        />
        <RoughBox
          width={isVertical ? 960 : 1380}
          height={isVertical ? 180 : 132}
          stroke={theme.palette.accent}
          fill={theme.palette.surface}
          roughness={theme.visualStyle.roughness}
          strokeWidth={2.2}
          seed={204}
          progress={ctaEnter}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              padding: isVertical ? "20px 26px" : "18px 32px",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: theme.typography.handFont,
                  fontSize: isVertical ? 34 : 30,
                  color: theme.palette.accent,
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                {visual.ctaBanner}
              </div>
              <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
                {visual.resources.map((r, ri) => (
                  <div key={ri} style={{ fontSize: isVertical ? 20 : 18, color: theme.palette.ink, fontWeight: 700 }}>
                    📌 {r.title} <span style={{ color: theme.palette.muted, fontWeight: 500 }}>· {r.subtitle}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Siamese Cat appears ONLY when theme allows official mascot! */}
            {theme.allowOfficialMascot && (
              <Img
                src={staticFile("brand/cat-front.png")}
                style={{ width: isVertical ? 116 : 96, height: isVertical ? 116 : 96, objectFit: "contain", borderRadius: 12 }}
              />
            )}
          </div>
        </RoughBox>
      </div>
    </div>
  );
};
