import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MarkerHighlight, MaskingTape, RoughBox } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type ConclusionVisual = Extract<SceneVisual, { kind: "conclusion-board" }>;

/**
 * 结论前置白板页（GEO 黄金 30 秒核心结论：手写大标题 + 荧光笔划重点 + 胶带固定三张对比判断卡）
 */
export const ConclusionBoardScene: React.FC<{
  visual: ConclusionVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";

  const titleSpring = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const highlightProg = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Split title around highlightWord
  const parts = visual.highlightWord ? visual.title.split(visual.highlightWord) : [visual.title];

  const cardWidth = isVertical ? 940 : 540;
  const cardHeight = isVertical ? 260 : 340;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isVertical ? 40 : 36 }}>
      {/* Header */}
      <div style={{ textAlign: "center", opacity: titleSpring, transform: `translateY(${(1 - titleSpring) * 18}px)` }}>
        <div
          style={{
            display: "inline-block",
            padding: "5px 16px",
            borderRadius: 99,
            background: theme.palette.accentSoft,
            color: theme.palette.accent,
            fontSize: isVertical ? 24 : 19,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          {visual.eyebrow}
        </div>
        <div
          style={{
            fontFamily: theme.typography.handFont,
            fontSize: isVertical ? 64 : 58,
            fontWeight: 700,
            lineHeight: 1.24,
            color: theme.palette.ink,
          }}
        >
          {parts.length === 2 ? (
            <>
              {parts[0]}
              <MarkerHighlight color={theme.palette.highlight} progress={highlightProg}>
                {visual.highlightWord}
              </MarkerHighlight>
              {parts[1]}
            </>
          ) : (
            visual.title
          )}
        </div>
      </div>

      {/* 3 Evidence Cards */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          gap: isVertical ? 26 : 32,
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
        }}
      >
        {visual.cards.map((card, i) => {
          const delay = Math.round(fps * (0.5 + i * 0.9));
          const cardProg = interpolate(frame, [delay, delay + 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const pop = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 130 } });

          const strokeColor =
            card.tone === "positive"
              ? theme.palette.positive
              : card.tone === "negative"
                ? theme.palette.negative
                : theme.palette.border;
          const badgeBg =
            card.tone === "positive"
              ? `${theme.palette.positive}20`
              : card.tone === "negative"
                ? `${theme.palette.negative}20`
                : `${theme.palette.ink}14`;

          return (
            <div
              key={i}
              style={{
                position: "relative",
                transform: `translateY(${(1 - pop) * 24}px) rotate(${i === 1 ? 0.6 : i === 0 ? -0.9 : 0.9}deg)`,
                opacity: Math.min(1, pop * 1.4),
              }}
            >
              {/* Masking tape pinned at top */}
              <MaskingTape
                color={theme.palette.tapeColor}
                width={82}
                rotate={i === 0 ? -4 : i === 1 ? 2 : -2}
                style={{ position: "absolute", top: -10, left: "50%", marginLeft: -41, zIndex: 4 }}
              />
              <RoughBox
                width={cardWidth}
                height={cardHeight}
                stroke={strokeColor}
                fill={theme.palette.surface}
                roughness={theme.visualStyle.roughness}
                strokeWidth={card.tone === "positive" ? theme.visualStyle.strokeWidth + 0.8 : theme.visualStyle.strokeWidth}
                seed={11 + i * 7}
                progress={cardProg}
                style={{
                  boxShadow: theme.visualStyle.hardShadow
                    ? `6px 6px 0 ${theme.palette.border}`
                    : "0 10px 28px rgba(0,0,0,0.06)",
                }}
              >
                <div
                  style={{
                    padding: isVertical ? "32px 34px" : "34px 30px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxSizing: "border-box",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                      {card.logo && (
                        <Img
                          src={staticFile(card.logo)}
                          style={{
                            width: isVertical ? 46 : 42,
                            height: isVertical ? 46 : 42,
                            borderRadius: 10,
                            objectFit: "cover",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                          }}
                        />
                      )}
                      <div
                        style={{
                          display: "inline-block",
                          padding: "5px 14px",
                          borderRadius: 8,
                          background: badgeBg,
                          color: strokeColor,
                          fontSize: isVertical ? 22 : 18,
                          fontWeight: 800,
                        }}
                      >
                        {card.tag}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: isVertical ? 36 : 31,
                        fontWeight: 800,
                        color: theme.palette.ink,
                        lineHeight: 1.28,
                        marginBottom: 12,
                      }}
                    >
                      {card.title}
                    </div>
                    <div
                      style={{
                        fontSize: isVertical ? 25 : 21,
                        color: theme.palette.muted,
                        lineHeight: 1.55,
                      }}
                    >
                      {card.desc}
                    </div>
                  </div>
                </div>
              </RoughBox>
            </div>
          );
        })}
      </div>

      {/* Bottom punchline footnote */}
      <div
        style={{
          fontSize: isVertical ? 26 : 21,
          color: theme.palette.muted,
          fontWeight: 600,
          borderBottom: `2px dashed ${theme.palette.accent}66`,
          paddingBottom: 6,
          opacity: interpolate(frame, [Math.round(fps * 2.8), Math.round(fps * 3.4)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {visual.footnote}
      </div>
    </div>
  );
};
