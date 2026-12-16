import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MarkerHighlight, MaskingTape, RoughBox } from "../components/RoughPrimitives";
import type { AspectMode, SceneVisual, ThemeSpec } from "../types";

type ChatDemoVisual = Extract<SceneVisual, { kind: "chat-demo" }>;

/**
 * 真实产品对话实录卡片 + 白板批注（严格参照 melo/README.md 里的真实对话交互结构：
 * 白底用户气泡 → 深灰 MELO 气泡 → 方案 A/B 选择 → 第 1 版 → 追问修改 → 第 2 版成品卡 + 真实歌声音波）
 */
export const ChatDemoScene: React.FC<{
  visual: ChatDemoVisual;
  theme: ThemeSpec;
  aspect: AspectMode;
}> = ({ visual, theme, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = aspect === "9:16";

  const cardEnter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const demoPlaying = frame > Math.round(fps * 3.8);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isVertical ? "column" : "row",
        gap: isVertical ? 34 : 44,
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
      }}
    >
      {/* Left/Top: Taped realistic MELO Producer Chat Mockup */}
      <div
        style={{
          position: "relative",
          flex: isVertical ? "none" : 1.18,
          width: isVertical ? "100%" : undefined,
          transform: `translateY(${(1 - cardEnter) * 26}px) rotate(-0.6deg)`,
          opacity: cardEnter,
        }}
      >
        <MaskingTape
          color={theme.palette.tapeColor}
          width={98}
          rotate={-3}
          style={{ position: "absolute", top: -12, left: "50%", marginLeft: -49, zIndex: 10 }}
        />

        <div
          style={{
            background: "#14161B",
            borderRadius: 20,
            border: `2.5px solid ${theme.palette.border}`,
            boxShadow: theme.visualStyle.hardShadow
              ? `8px 8px 0 ${theme.palette.border}`
              : "0 18px 42px rgba(0,0,0,0.18)",
            padding: isVertical ? "24px 24px" : "24px 28px",
            color: "#F3F4F6",
          }}
        >
          {/* Window header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 14,
              marginBottom: 16,
              borderBottom: "1px solid rgba(255,255,255,0.10)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Img
                src={staticFile("brand/melo-app.png")}
                style={{ width: 32, height: 32, borderRadius: 8 }}
              />
              <span style={{ fontSize: isVertical ? 22 : 19, fontWeight: 800, color: "#FFFFFF" }}>
                MELO 制作人对话 · 实测录屏还原
              </span>
            </div>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 99,
                background: "rgba(45, 212, 191, 0.16)",
                color: "#5EEAD4",
                fontSize: isVertical ? 18 : 15,
                fontWeight: 700,
              }}
            >
              多轮迭代
            </span>
          </div>

          {/* Chat messages appearing progressively */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {visual.messages.map((m, idx) => {
              const appearFrame = Math.round(fps * (0.35 + idx * 1.15));
              const prog = spring({ frame: Math.max(0, frame - appearFrame), fps, config: { damping: 15, stiffness: 140 } });
              const isUser = m.role === "user";

              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isUser ? "flex-end" : "flex-start",
                    opacity: prog,
                    transform: `translateY(${(1 - prog) * 14}px)`,
                  }}
                >
                  <div
                    style={{
                      maxWidth: "88%",
                      padding: isVertical ? "12px 18px" : "11px 16px",
                      borderRadius: 14,
                      background: isUser ? "#FFFFFF" : "#252933",
                      color: isUser ? "#18181B" : "#F3F4F6",
                      fontSize: isVertical ? 22 : 18,
                      fontWeight: isUser ? 600 : 500,
                      lineHeight: 1.45,
                      border: isUser ? "none" : "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    {m.text}
                    {m.options && (
                      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                        {m.options.map((opt, oi) => {
                          const selected = m.picked === oi;
                          return (
                            <div
                              key={oi}
                              style={{
                                flex: 1,
                                padding: "8px 12px",
                                borderRadius: 10,
                                background: selected ? "rgba(114, 85, 246, 0.28)" : "rgba(255,255,255,0.05)",
                                border: selected ? "1.5px solid #A78BFA" : "1px solid rgba(255,255,255,0.12)",
                                fontSize: isVertical ? 18 : 15,
                                color: selected ? "#EDE9FE" : "#9CA3AF",
                                fontWeight: selected ? 700 : 500,
                              }}
                            >
                              {selected ? "✓ " : ""}
                              {opt}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {m.takeBadge && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px 12px",
                          borderRadius: 12,
                          background: "rgba(255,255,255,0.06)",
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <Img
                          src={staticFile(visual.coverImage)}
                          style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover" }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: isVertical ? 20 : 17, fontWeight: 700, color: "#FFFFFF" }}>
                            {visual.songTitle}{" "}
                            <span
                              style={{
                                fontSize: 13,
                                padding: "2px 8px",
                                borderRadius: 6,
                                background: "#10B98133",
                                color: "#6EE7B7",
                                marginLeft: 6,
                              }}
                            >
                              {m.takeBadge}
                            </span>
                          </div>
                          <div style={{ fontSize: isVertical ? 16 : 14, color: "#9CA3AF", marginTop: 2 }}>
                            {visual.songMeta}
                          </div>
                        </div>
                        {/* Animated live equalizer bars */}
                        <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 28 }}>
                          {[0.5, 0.9, 0.7, 1.0, 0.6].map((amp, bi) => {
                            const h = demoPlaying
                              ? 6 + Math.abs(Math.sin(frame * 0.28 + bi * 1.3)) * 22 * amp
                              : 6 + amp * 8;
                            return (
                              <div
                                key={bi}
                                style={{
                                  width: 4,
                                  height: h,
                                  borderRadius: 3,
                                  background: "#5EEAD4",
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right/Bottom: Handwritten Whiteboard Annotations */}
      <div
        style={{
          flex: isVertical ? "none" : 0.88,
          width: isVertical ? "100%" : undefined,
          display: "flex",
          flexDirection: "column",
          gap: isVertical ? 20 : 22,
        }}
      >
        <div>
          <div style={{ fontSize: isVertical ? 22 : 18, fontWeight: 800, color: theme.palette.accent, marginBottom: 8 }}>
            {visual.eyebrow}
          </div>
          <div
            style={{
              fontFamily: theme.typography.handFont,
              fontSize: isVertical ? 50 : 46,
              fontWeight: 700,
              lineHeight: 1.22,
              color: theme.palette.ink,
            }}
          >
            {visual.title}
          </div>
        </div>

        <RoughBox
          width={isVertical ? 960 : 640}
          height={isVertical ? 320 : 350}
          stroke={theme.palette.border}
          fill={theme.palette.surface}
          roughness={theme.visualStyle.roughness}
          strokeWidth={theme.visualStyle.strokeWidth}
          seed={77}
          progress={interpolate(frame, [10, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          style={{
            boxShadow: theme.visualStyle.hardShadow ? `5px 5px 0 ${theme.palette.border}` : "0 8px 22px rgba(0,0,0,0.05)",
          }}
        >
          <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontSize: isVertical ? 26 : 22, fontWeight: 800, color: theme.palette.accent }}>
              ✎ {visual.annotationTitle}
            </div>
            {visual.annotationPoints.map((pt, i) => {
              const pDelay = Math.round(fps * (1.2 + i * 1.1));
              const prog = interpolate(frame, [pDelay, pDelay + 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    fontSize: isVertical ? 25 : 21,
                    lineHeight: 1.48,
                    color: theme.palette.ink,
                    fontWeight: 600,
                    opacity: prog,
                    transform: `translateX(${(1 - prog) * 18}px)`,
                  }}
                >
                  <span style={{ color: theme.palette.positive, fontWeight: 900 }}>✓</span>
                  <span>
                    {i === visual.annotationPoints.length - 1 ? (
                      <MarkerHighlight color={theme.palette.highlight} progress={prog}>
                        {pt}
                      </MarkerHighlight>
                    ) : (
                      pt
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </RoughBox>
      </div>
    </div>
  );
};
