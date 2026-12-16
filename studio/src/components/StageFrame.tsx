import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { AspectMode, ThemeSpec } from "../types";

/**
 * 角色/视觉徽章（按主题严格隔离：仅 melo-official 允许显示官方暹罗猫 IP）
 */
export const ThemeAvatar: React.FC<{
  theme: ThemeSpec;
  mood?: "neutral" | "thinking" | "happy" | "surprised";
  size?: number;
}> = ({ theme, mood = "neutral", size = 76 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = Math.sin(frame / 10) * 3.5;
  const blink = frame % 110 > 105 ? 0.15 : 1;

  if (theme.allowOfficialMascot && theme.visualStyle.avatarStyle === "siamese-cat") {
    const sprite =
      mood === "happy"
        ? "brand/cat-vinyl.png"
        : mood === "surprised"
          ? "brand/cat-headphones.png"
          : mood === "thinking"
            ? "brand/cat-smug.png"
            : "brand/cat-front.png";
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          border: `3px solid ${theme.palette.accent}`,
          background: "#FFFFFF",
          boxShadow: "0 6px 18px rgba(114,85,246,0.22)",
          transform: `translateY(${bob}px)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile(sprite)}
          style={{ width: "92%", height: "92%", objectFit: "contain" }}
        />
      </div>
    );
  }

  if (theme.visualStyle.avatarStyle === "waveform-orb") {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          background: "linear-gradient(135deg, #1E2534, #11151E)",
          border: `1.5px solid ${theme.palette.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          boxShadow: `0 0 22px ${theme.palette.accentSoft}`,
        }}
      >
        {[0.45, 0.9, 0.65, 1.0, 0.55].map((h, i) => {
          const wave = 0.35 + Math.abs(Math.sin(frame * 0.18 + i * 1.1)) * h;
          return (
            <div
              key={i}
              style={{
                width: 5,
                height: Math.round(size * 0.52 * wave),
                borderRadius: 4,
                background: i % 2 === 0 ? theme.palette.accent : theme.palette.positive,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (theme.visualStyle.avatarStyle === "pop-badge") {
    const rot = Math.sin(frame / 12) * 4;
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 12,
          background: theme.palette.highlight,
          border: `3.5px solid ${theme.palette.border}`,
          boxShadow: `4px 4px 0 ${theme.palette.border}`,
          transform: `rotate(${rot}deg)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: theme.typography.handFont,
          fontWeight: 900,
          color: theme.palette.ink,
          fontSize: size * 0.28,
          lineHeight: 1.05,
        }}
      >
        <span>实测</span>
        <span style={{ fontSize: size * 0.2, color: theme.palette.accent }}>LAB</span>
      </div>
    );
  }

  if (theme.visualStyle.avatarStyle === "diary-pen") {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: theme.palette.accentSoft,
          border: `2px dashed ${theme.palette.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${bob * 0.6}px)`,
        }}
      >
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 40 40" fill="none">
          <path
            d="M28 6L34 12L15 31L7 33L9 25L28 6Z"
            stroke={theme.palette.accent}
            strokeWidth="2.6"
            strokeLinejoin="round"
            fill="#FFF"
          />
          <path d="M23 11L29 17" stroke={theme.palette.ink} strokeWidth="2.2" />
        </svg>
      </div>
    );
  }

  // Default: paper-lab minimalist glasses reviewer character (inspired by 数字黑魔法's flat mascot, distinct neutral design)
  const popScale = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  return (
    <div style={{ width: size, height: size, transform: `translateY(${bob}px) scale(${0.85 + popScale * 0.15})` }}>
      <svg width={size} height={size} viewBox="0 0 88 88" fill="none">
        {/* Soft shadow */}
        <ellipse cx="44" cy="82" rx="22" ry="4" fill="rgba(0,0,0,0.10)" />
        {/* Body */}
        <path d="M25 80 C25 60, 63 60, 63 80 Z" fill={theme.palette.positive} stroke={theme.palette.ink} strokeWidth="2.4" />
        {/* Head */}
        <circle cx="44" cy="37" r="22" fill="#FFFDF8" stroke={theme.palette.ink} strokeWidth="2.5" />
        {/* Minimalist hair cap */}
        <path d="M22 35 C22 18, 66 18, 66 34 C56 26, 33 26, 22 35 Z" fill={theme.palette.ink} />
        {/* Round glasses */}
        <circle cx="36" cy="40" r="6.8" fill="#FFFFFF" stroke={theme.palette.ink} strokeWidth="2.2" />
        <circle cx="52" cy="40" r="6.8" fill="#FFFFFF" stroke={theme.palette.ink} strokeWidth="2.2" />
        <line x1="42.8" y1="40" x2="45.2" y2="40" stroke={theme.palette.ink} strokeWidth="2.2" />
        {/* Pupils with blink */}
        <ellipse cx="36" cy="40" rx="2" ry={2.2 * blink} fill={theme.palette.ink} />
        <ellipse cx="52" cy="40" rx="2" ry={2.2 * blink} fill={theme.palette.ink} />
        {/* Expression mouth */}
        {mood === "surprised" ? (
          <circle cx="44" cy="51" r="3.5" fill={theme.palette.accent} />
        ) : mood === "happy" ? (
          <path d="M38 49 Q44 55 50 49" stroke={theme.palette.ink} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M40 51 Q44 52.5 48 51" stroke={theme.palette.ink} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        )}
        {/* Tiny exclamation mark when surprised */}
        {mood === "surprised" && (
          <text x="69" y="24" fill={theme.palette.accent} fontSize="20" fontWeight="900">
            !
          </text>
        )}
      </svg>
    </div>
  );
};

/**
 * 舞台底板：负责纸纹、网格背景、顶栏章节进度、呼吸感镜头推进与安全区留白
 */
export const StageFrame: React.FC<{
  theme: ThemeSpec;
  aspect: AspectMode;
  chapterTitle: string;
  beatIndex: number;
  totalBeats: number;
  camera?: "none" | "slow-push" | "pan-right" | "zoom-focus";
  mood?: "neutral" | "thinking" | "happy" | "surprised";
  hideChrome?: boolean;
  children: React.ReactNode;
}> = ({
  theme,
  aspect,
  chapterTitle,
  beatIndex,
  totalBeats,
  camera = "slow-push",
  mood = "neutral",
  hideChrome = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const isVertical = aspect === "9:16";

  // Subtle camera motion (never jarring, creates living whiteboard depth like 数字黑魔法's GPT-6.3)
  let scale = 1;
  let tx = 0;
  let ty = 0;
  if (camera === "slow-push") {
    scale = interpolate(frame, [0, durationInFrames], [1.0, 1.032], { extrapolateRight: "clamp" });
  } else if (camera === "pan-right") {
    scale = 1.025;
    tx = interpolate(frame, [0, durationInFrames], [12, -12], { extrapolateRight: "clamp" });
  } else if (camera === "zoom-focus") {
    scale = interpolate(frame, [0, Math.min(35, durationInFrames)], [0.985, 1.015], { extrapolateRight: "clamp" });
  }

  const gridBg: React.CSSProperties = (() => {
    switch (theme.visualStyle.gridStyle) {
      case "dots":
        return {
          backgroundImage: `radial-gradient(${theme.palette.ink}18 1.5px, transparent 1.5px)`,
          backgroundSize: "30px 30px",
        };
      case "blueprint":
        return {
          backgroundImage: `linear-gradient(${theme.palette.border}55 1px, transparent 1px), linear-gradient(90deg, ${theme.palette.border}55 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        };
      case "notebook":
        return {
          backgroundImage: `linear-gradient(transparent 39px, ${theme.palette.border}1f 40px)`,
          backgroundSize: "100% 40px",
        };
      case "comic-rays":
        return {
          backgroundImage: `repeating-conic-gradient(from 0deg at 50% 42%, ${theme.palette.bg} 0deg 10deg, ${theme.palette.bgSecondary} 10deg 20deg)`,
        };
      default:
        return {};
    }
  })();

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: theme.palette.bg,
        color: theme.palette.ink,
        fontFamily: theme.typography.sansFont,
        overflow: "hidden",
      }}
    >
      {/* Subtle textured backdrop */}
      <div style={{ position: "absolute", inset: 0, ...gridBg, opacity: 0.9 }} />

      {/* Warm paper vignette & organic grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${theme.palette.bgSecondary}aa 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Top minimal chrome: chapter pill + thin progress dots */}
      {!hideChrome && (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 54 : 30,
            left: isVertical ? 44 : 52,
            right: isVertical ? 44 : 52,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <ThemeAvatar theme={theme} mood={mood} size={isVertical ? 68 : 60} />
            <div
              style={{
                padding: "8px 18px",
                borderRadius: theme.visualStyle.borderRadius,
                background: theme.palette.surface,
                border: `${theme.visualStyle.hardShadow ? 2.5 : 1.5}px solid ${theme.palette.border}55`,
                boxShadow: theme.visualStyle.hardShadow
                  ? `3px 3px 0 ${theme.palette.border}`
                  : "0 3px 10px rgba(0,0,0,0.06)",
                fontSize: isVertical ? 24 : 20,
                fontWeight: 700,
                color: theme.palette.ink,
                letterSpacing: "0.02em",
              }}
            >
              <span style={{ color: theme.palette.accent, marginRight: 8 }}>0{beatIndex + 1}</span>
              {chapterTitle}
            </div>
          </div>

          {/* Minimal chapter step bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            {Array.from({ length: totalBeats }).map((_, idx) => {
              const active = idx === beatIndex;
              const passed = idx < beatIndex;
              return (
                <div
                  key={idx}
                  style={{
                    width: active ? 28 : 10,
                    height: 10,
                    borderRadius: 99,
                    background: active
                      ? theme.palette.accent
                      : passed
                        ? theme.palette.positive
                        : `${theme.palette.ink}25`,
                    transition: "all 0.2s",
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Main animated camera stage (keeps safe margin for top chrome & bottom subtitles) */}
      <div
        style={{
          position: "absolute",
          top: hideChrome ? 0 : isVertical ? 148 : 108,
          bottom: hideChrome ? 0 : isVertical ? 230 : 122,
          left: hideChrome ? 0 : isVertical ? 44 : 60,
          right: hideChrome ? 0 : isVertical ? 44 : 60,
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          transformOrigin: "center center",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};
