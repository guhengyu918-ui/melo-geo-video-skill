import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { AspectMode, ThemeSpec } from "../types";

/**
 * 把一段完整口播按标点与字数切成 10–18 字的单行短字幕，
 * 按字数比例精确铺在音频时长内（不挡画面、阅读毫无压力）
 */
function splitNarrationIntoChunks(text: string, maxChars: number): Array<{ text: string; weight: number }> {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];

  // Split by natural Chinese/English punctuation first
  const rawSegments = clean
    .split(/(?<=[，。！？；：、,.!?;])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const seg of rawSegments) {
    const stripped = seg.replace(/[，。；：、,.!?;]+$/, "").trim();
    if (!stripped) continue;
    if (stripped.length <= maxChars) {
      if (chunks.length > 0 && chunks[chunks.length - 1].length + stripped.length + 1 <= maxChars) {
        chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}，${stripped}`;
      } else {
        chunks.push(stripped);
      }
    } else {
      // Break overly long clause evenly
      const parts = Math.ceil(stripped.length / maxChars);
      const step = Math.ceil(stripped.length / parts);
      for (let i = 0; i < stripped.length; i += step) {
        chunks.push(stripped.slice(i, i + step));
      }
    }
  }

  return chunks.map((c) => ({ text: c, weight: Math.max(4, c.length) }));
}

export const SubtitleBar: React.FC<{
  text: string;
  speakingFrames: number;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ text, speakingFrames, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";
  const maxChars = isVertical ? 16 : 22;

  const timeline = useMemo(() => {
    const chunks = splitNarrationIntoChunks(text, maxChars);
    const totalWeight = chunks.reduce((sum, c) => sum + c.weight, 0) || 1;
    let cursor = 0;
    return chunks.map((c) => {
      const start = Math.round((cursor / totalWeight) * speakingFrames);
      cursor += c.weight;
      const end = Math.round((cursor / totalWeight) * speakingFrames);
      return { text: c.text, start, end };
    });
  }, [text, maxChars, speakingFrames]);

  const active = timeline.find((c) => frame >= c.start && frame < c.end) ?? timeline[timeline.length - 1];
  if (!active || frame > speakingFrames + Math.round(fps * 0.25)) return null;

  const localFrame = frame - active.start;
  const opacity = interpolate(localFrame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const translateY = interpolate(localFrame, [0, 6], [6, 0], { extrapolateRight: "clamp" });

  const boxStyle: React.CSSProperties = (() => {
    const base: React.CSSProperties = {
      padding: isVertical ? "14px 26px" : "11px 24px",
      fontSize: isVertical ? 34 : 28,
      fontWeight: 700,
      lineHeight: 1.32,
      letterSpacing: "0.02em",
      textAlign: "center",
      maxWidth: isVertical ? "90%" : "78%",
      fontFamily: theme.typography.sansFont,
      background: theme.palette.subtitleBg,
      color: theme.palette.subtitleText,
    };
    switch (theme.visualStyle.subtitleStyle) {
      case "comic-box":
        return {
          ...base,
          borderRadius: 6,
          border: `3.5px solid ${theme.palette.border}`,
          boxShadow: `5px 5px 0 ${theme.palette.border}`,
        };
      case "white-card":
        return {
          ...base,
          borderRadius: 14,
          border: `1.5px solid ${theme.palette.border}40`,
          boxShadow: "0 8px 24px rgba(59, 47, 47, 0.12)",
        };
      case "neon-bar":
        return {
          ...base,
          borderRadius: 10,
          border: `1.5px solid ${theme.palette.accent}99`,
          boxShadow: `0 6px 26px rgba(0, 0, 0, 0.55)`,
        };
      case "warm-ribbon":
        return {
          ...base,
          borderRadius: 99,
          border: `2px solid ${theme.palette.accent}`,
          boxShadow: "0 8px 22px rgba(114, 85, 246, 0.25)",
        };
      default: // dark-pill (like 数字黑魔法's v1 & v3!)
        return {
          ...base,
          borderRadius: 10,
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.22)",
        };
    }
  })();

  return (
    <div
      style={{
        position: "absolute",
        bottom: isVertical ? 96 : 36,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div style={boxStyle}>{active.text}</div>
    </div>
  );
};
