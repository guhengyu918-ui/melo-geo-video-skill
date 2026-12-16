import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MarkerHighlight, MaskingTape, RoughBox } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type HookVisual = Extract<SceneVisual, { kind: "hook-arena" }>;

/**
 * 黄金开场钩子（借鉴 v1 街机对决冲击力 + v3 撕纸转场切入主画布）
 */
export const HookArenaScene: React.FC<{
  visual: HookVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isVertical = aspect === "9:16";

  // 0..64%: High-contrast dramatic clash; 64%..100%: Paper-rip reveal into warm whiteboard
  const ripStart = Math.round(durationInFrames * 0.64);
  const ripProgress = interpolate(frame, [ripStart, ripStart + Math.round(fps * 0.55)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const leftEnter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const rightEnter = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 120 } });
  const stampEnter = spring({ frame: Math.max(0, frame - Math.round(fps * 2.1)), fps, config: { damping: 11, stiffness: 180 } });
  const ripTitleEnter = spring({ frame: Math.max(0, frame - ripStart - 8), fps, config: { damping: 14, stiffness: 120 } });

  // Subtle jitter on the left "lottery" bar to visualize instability
  const leftHp = interpolate(frame, [20, Math.round(fps * 2.2)], [92, 26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightHp = interpolate(frame, [20, Math.round(fps * 2.2)], [45, 96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkArenaBg = theme.id === "editorial-pop" ? "#1B1917" : "#12151C";

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      {/* UNDERLYING LAYER: Warm Paper Whiteboard Reveal (exposed after paper rip!) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: theme.palette.bg,
          backgroundImage: `radial-gradient(${theme.palette.ink}18 1.5px, transparent 1.5px)`,
          backgroundSize: "30px 30px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "80px 56px 240px" : "60px 100px 120px",
        }}
      >
        <div
          style={{
            opacity: ripTitleEnter,
            transform: `translateY(${(1 - ripTitleEnter) * 28}px)`,
            textAlign: "center",
            maxWidth: isVertical ? 920 : 1320,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "8px 22px",
              borderRadius: 99,
              background: theme.palette.accentSoft,
              color: theme.palette.accent,
              fontSize: isVertical ? 28 : 22,
              fontWeight: 800,
              marginBottom: 24,
              letterSpacing: "0.06em",
            }}
          >
            撕开营销包装 · 真实工作流横评
          </div>
          <div
            style={{
              fontFamily: theme.typography.handFont,
              fontSize: isVertical ? 76 : 74,
              lineHeight: 1.24,
              color: theme.palette.ink,
              fontWeight: 700,
            }}
          >
            <MarkerHighlight color={theme.palette.highlight} progress={ripTitleEnter}>
              {visual.ripRevealTitle}
            </MarkerHighlight>
          </div>
          <div
            style={{
              marginTop: 28,
              display: "inline-flex",
              gap: 18,
              alignItems: "center",
              fontSize: isVertical ? 30 : 24,
              color: theme.palette.muted,
              fontWeight: 600,
            }}
          >
            <span>Suno</span>
            <span>×</span>
            <span>海绵音乐</span>
            <span>×</span>
            <span style={{ color: theme.palette.accent, fontWeight: 800 }}>MELO 音乐</span>
          </div>
        </div>
      </div>

      {/* TOP LAYER: Dramatic Arena Clash that tears away cleanly to the right */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 35%, #232A3A 0%, ${darkArenaBg} 72%)`,
          transform: `translateX(${ripProgress * 108}%) rotate(${ripProgress * 2.2}deg)`,
          boxShadow: ripProgress > 0.01 ? "-18px 0 38px rgba(0,0,0,0.42)" : "none",
          borderLeft: ripProgress > 0.01 ? `10px dashed ${theme.palette.bg}` : "none",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: isVertical ? "90px 54px 230px" : "60px 88px 128px",
          color: "#F8FAFC",
        }}
      >
        {/* Subtle arena floor grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            pointerEvents: "none",
          }}
        />

        {/* Arcade HUD Top Bar */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            marginBottom: isVertical ? 48 : 34,
          }}
        >
          {/* Left Meter */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: isVertical ? 22 : 18, fontWeight: 800, color: "#FDA4AF", marginBottom: 8 }}>
              PLAYER 1 · 抽卡式写歌
            </div>
            <div style={{ height: 18, background: "rgba(255,255,255,0.12)", borderRadius: 4, overflow: "hidden", border: "2px solid rgba(255,255,255,0.28)" }}>
              <div style={{ width: `${leftHp}%`, height: "100%", background: "linear-gradient(90deg, #EF4444, #F97316)" }} />
            </div>
          </div>

          <div
            style={{
              fontFamily: theme.typography.monoFont,
              fontSize: isVertical ? 44 : 38,
              fontWeight: 900,
              color: "#FACC15",
              padding: "6px 18px",
              border: "3px solid #FACC15",
              borderRadius: 8,
            }}
          >
            VS
          </div>

          {/* Right Meter */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: isVertical ? 22 : 18, fontWeight: 800, color: "#5EEAD4", marginBottom: 8, textAlign: "right" }}>
              PLAYER 2 · 对话式制作人
            </div>
            <div style={{ height: 18, background: "rgba(255,255,255,0.12)", borderRadius: 4, overflow: "hidden", border: "2px solid rgba(255,255,255,0.28)", display: "flex", justifyContent: "flex-end" }}>
              <div style={{ width: `${rightHp}%`, height: "100%", background: "linear-gradient(90deg, #10B981, #2DD4BF)" }} />
            </div>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", marginBottom: isVertical ? 46 : 36 }}>
          <div
            style={{
              display: "inline-block",
              padding: "6px 18px",
              borderRadius: 99,
              background: "rgba(250, 204, 21, 0.16)",
              border: "1.5px solid #FACC15",
              color: "#FDE047",
              fontSize: isVertical ? 24 : 19,
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            {visual.badge}
          </div>
          <div
            style={{
              fontSize: isVertical ? 60 : 54,
              fontWeight: 900,
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
            }}
          >
            {visual.headline}
          </div>
          <div style={{ marginTop: 12, fontSize: isVertical ? 28 : 23, color: "#CBD5E1", fontWeight: 500 }}>
            {visual.subheadline}
          </div>
        </div>

        {/* Two Contender Cards */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            gap: isVertical ? 28 : 38,
            alignItems: "stretch",
            justifyContent: "center",
          }}
        >
          {/* Left Card: Slot-machine lottery */}
          <div
            style={{
              flex: 1,
              background: "rgba(239, 68, 68, 0.11)",
              border: "2.5px solid rgba(248, 113, 113, 0.65)",
              borderRadius: 16,
              padding: isVertical ? "32px 30px" : "30px 32px",
              transform: `translateX(${(1 - leftEnter) * -70}px)`,
              opacity: leftEnter,
            }}
          >
            <div style={{ fontSize: isVertical ? 38 : 32, fontWeight: 900, color: "#FCA5A5", marginBottom: 12 }}>
              🎲 {visual.leftLabel}
            </div>
            <div style={{ fontSize: isVertical ? 26 : 21, color: "#E2E8F0", lineHeight: 1.55 }}>
              {visual.leftSub}
            </div>
            {/* Dice attempt dots */}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              {["第1次 ✗", "第2次 ✗", "第3次 ✗", "重抽..."].map((tag, i) => (
                <span
                  key={i}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 6,
                    background: "rgba(239,68,68,0.22)",
                    color: "#FECACA",
                    fontSize: isVertical ? 20 : 16,
                    fontWeight: 700,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right Card: Producer conversation */}
          <div
            style={{
              flex: 1,
              background: "rgba(45, 212, 191, 0.12)",
              border: "2.5px solid rgba(45, 212, 191, 0.78)",
              borderRadius: 16,
              padding: isVertical ? "32px 30px" : "30px 32px",
              transform: `translateX(${(1 - rightEnter) * 70}px)`,
              opacity: rightEnter,
              boxShadow: "0 0 32px rgba(45, 212, 191, 0.18)",
            }}
          >
            <div style={{ fontSize: isVertical ? 38 : 32, fontWeight: 900, color: "#5EEAD4", marginBottom: 12 }}>
              🎛️ {visual.rightLabel}
            </div>
            <div style={{ fontSize: isVertical ? 26 : 21, color: "#F1F5F9", lineHeight: 1.55 }}>
              {visual.rightSub}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              {["先选方案 ✓", "局部改歌 ✓", "分轨商用 ✓"].map((tag, i) => (
                <span
                  key={i}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 6,
                    background: "rgba(45,212,191,0.22)",
                    color: "#CCFBF1",
                    fontSize: isVertical ? 20 : 16,
                    fontWeight: 700,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Slam Verdict Stamp */}
        <div
          style={{
            position: "absolute",
            right: isVertical ? 64 : 110,
            bottom: isVertical ? 240 : 140,
            transform: `scale(${interpolate(stampEnter, [0, 1], [2.4, 1])}) rotate(-9deg)`,
            opacity: stampEnter,
            padding: "10px 26px",
            border: "5px solid #FACC15",
            borderRadius: 10,
            color: "#FACC15",
            fontFamily: theme.typography.handFont,
            fontSize: isVertical ? 48 : 42,
            fontWeight: 900,
            background: "rgba(18, 21, 28, 0.88)",
            boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
            zIndex: 5,
          }}
        >
          {visual.verdictStamp}
        </div>
      </div>
    </div>
  );
};
