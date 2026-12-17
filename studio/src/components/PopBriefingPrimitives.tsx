import React from "react";
import { AbsoluteFill, Img, Video, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const POP_PALETTE = {
  navy: "#14213D",
  navySoft: "#334155",
  cobalt: "#2E67F8",
  cobaltSoft: "#DBEAFE",
  coral: "#F43F5E",
  coralSoft: "#FFE4E6",
  lemon: "#FACC15",
  lemonSoft: "#FEF9C3",
  emerald: "#10B981",
  white: "#FFFFFF",
  paper: "#F8FAFC",
} as const;

export const POP_FONT = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif";

/** Airy pastel watercolor backdrop matching editorial finance-pop aesthetics */
export const PopWatercolorBackdrop: React.FC<{
  bgSrc?: string;
  veilOpacity?: number;
}> = ({ bgSrc = "art/orig06a_watercolor_bg.jpg", veilOpacity = 0.14 }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 300], [1.0, 1.045], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#EEF4FF", overflow: "hidden" }}>
      <Img
        src={staticFile(bgSrc)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${drift})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(255,255,255,${veilOpacity + 0.18}) 0%, rgba(255,255,255,${veilOpacity}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Signature Neobrutalist pop-editorial white card with deep navy border, hard offset shadow & straddling top pill */
export const PopCard: React.FC<{
  title?: string;
  titleBg?: string;
  sourceLabel?: string;
  width?: number | string;
  height?: number | string;
  delayFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  title,
  titleBg = POP_PALETTE.cobalt,
  sourceLabel,
  width = 1480,
  height = "auto",
  delayFrames = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delayFrames);
  const pop = spring({ frame: local, fps, config: { damping: 16, stiffness: 155 } });

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        backgroundColor: POP_PALETTE.white,
        border: `3.5px solid ${POP_PALETTE.navy}`,
        borderRadius: 28,
        boxShadow: `10px 12px 0px ${POP_PALETTE.navy}`,
        transform: `translateY(${interpolate(pop, [0, 1], [34, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
        opacity: interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
        fontFamily: POP_FONT,
        ...style,
      }}
    >
      {title ? (
        <div
          style={{
            position: "absolute",
            top: -28,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: titleBg,
            color: "#FFFFFF",
            border: `3px solid ${POP_PALETTE.navy}`,
            borderRadius: 999,
            padding: "8px 34px",
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
            boxShadow: `4px 5px 0px ${POP_PALETTE.navy}`,
            zIndex: 5,
          }}
        >
          {title}
        </div>
      ) : null}

      {sourceLabel ? (
        <div
          style={{
            position: "absolute",
            top: -46,
            right: 8,
            backgroundColor: "rgba(255,255,255,0.9)",
            border: `2px solid ${POP_PALETTE.navy}`,
            borderRadius: 10,
            padding: "4px 14px",
            fontSize: 18,
            fontWeight: 600,
            color: POP_PALETTE.navySoft,
          }}
        >
          {sourceLabel}
        </div>
      ) : null}

      {children}
    </div>
  );
};

/** Clean airy chapter divider: —— 01 —— / Bold Italic Navy Title */
export const PopChapterDivider: React.FC<{
  indexText: string;
  title: string;
  subtitle?: string;
  bgSrc?: string;
}> = ({ indexText, title, subtitle, bgSrc = "art/orig06a_watercolor_bg.jpg" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lineGrow = spring({ frame, fps, config: { damping: 18, stiffness: 130 } });
  const titlePop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 170 } });

  return (
    <AbsoluteFill style={{ fontFamily: POP_FONT }}>
      <PopWatercolorBackdrop bgSrc={bgSrc} veilOpacity={0.22} />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 32, opacity: lineGrow }}>
          <div
            style={{
              width: interpolate(lineGrow, [0, 1], [0, 210]),
              height: 4,
              borderRadius: 4,
              backgroundColor: POP_PALETTE.navy,
            }}
          />
          <div
            style={{
              fontSize: 56,
              fontWeight: 900,
              fontStyle: "italic",
              color: POP_PALETTE.navy,
              letterSpacing: "0.06em",
            }}
          >
            {indexText}
          </div>
          <div
            style={{
              width: interpolate(lineGrow, [0, 1], [0, 210]),
              height: 4,
              borderRadius: 4,
              backgroundColor: POP_PALETTE.navy,
            }}
          />
        </div>

        <div
          style={{
            fontSize: 128,
            fontWeight: 900,
            fontStyle: "italic",
            color: POP_PALETTE.navy,
            letterSpacing: "0.06em",
            transform: `translateY(${interpolate(titlePop, [0, 1], [36, 0])}px) scale(${interpolate(titlePop, [0, 1], [0.88, 1])})`,
            opacity: titlePop,
          }}
        >
          {title}
        </div>

        {subtitle ? (
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              color: POP_PALETTE.cobalt,
              letterSpacing: "0.1em",
              opacity: interpolate(titlePop, [0.4, 1], [0, 1], { extrapolateLeft: "clamp" }),
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Blurred warm B-Roll + giant ghosted English backdrop (WHY/COST/HOW) + kinetic high-impact question headline */
export const PopBigQuestionStage: React.FC<{
  bgSrc: string;
  ghostWord: string;
  line1: string;
  line2: string;
  accentWord?: string;
}> = ({ bgSrc, ghostWord, line1, line2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const bgScale = interpolate(frame, [0, 120], [1.04, 1.12], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#10141F", overflow: "hidden", fontFamily: POP_FONT }}>
      <Img
        src={staticFile(bgSrc)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(8px) brightness(0.46) saturate(1.1)",
          transform: `scale(${bgScale})`,
        }}
      />
      {/* Giant ghosted outline English backdrop */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontSize: 420,
            fontWeight: 900,
            fontStyle: "italic",
            letterSpacing: "0.08em",
            color: "transparent",
            WebkitTextStroke: "4px rgba(255,255,255,0.16)",
            transform: `translateX(${interpolate(frame, [0, 90], [-18, 18])}px)`,
            userSelect: "none",
          }}
        >
          {ghostWord}
        </div>
      </AbsoluteFill>

      {/* Punchy bold italic centered question lines */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 120px",
          gap: 18,
          transform: `scale(${interpolate(pop, [0, 1], [1.14, 1])}) translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
          opacity: pop,
        }}
      >
        <div
          style={{
            fontSize: 78,
            fontWeight: 900,
            fontStyle: "italic",
            color: "#FFFFFF",
            textAlign: "center",
            lineHeight: 1.25,
            textShadow: "0 8px 28px rgba(0,0,0,0.75), 0 3px 0 #0B1120",
            letterSpacing: "0.02em",
          }}
        >
          {line1}
        </div>
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            fontStyle: "italic",
            color: POP_PALETTE.lemon,
            textAlign: "center",
            lineHeight: 1.25,
            textShadow: "0 8px 28px rgba(0,0,0,0.82), 0 4px 0 #0B1120",
            letterSpacing: "0.02em",
          }}
        >
          {line2}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Realistic animated optical magnifying glass sweeping over a crisp document/price-tag scene */
export const PopMagnifierSweep: React.FC<{
  lensX: number;
  lensY: number;
  radius?: number;
  zoom?: number;
  handleAngleDeg?: number;
  renderScene: () => React.ReactNode;
}> = ({ lensX, lensY, radius = 215, zoom = 1.48, handleAngleDeg = 42, renderScene }) => {
  const rad = (handleAngleDeg * Math.PI) / 180;
  const hx0 = lensX + Math.cos(rad) * (radius + 6);
  const hy0 = lensY + Math.sin(rad) * (radius + 6);
  const handleLen = 360;
  const hx1 = hx0 + Math.cos(rad) * handleLen;
  const hy1 = hy0 + Math.sin(rad) * handleLen;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Base 1x scene */}
      <AbsoluteFill>{renderScene()}</AbsoluteFill>

      {/* Soft lens shadow cast onto background */}
      <div
        style={{
          position: "absolute",
          left: lensX - radius + 16,
          top: lensY - radius + 22,
          width: radius * 2,
          height: radius * 2,
          borderRadius: "50%",
          boxShadow: "0 26px 52px rgba(10, 18, 36, 0.36)",
          pointerEvents: "none",
        }}
      />

      {/* Magnified optical lens interior (real zoom centered exactly on lensX, lensY!) */}
      <div
        style={{
          position: "absolute",
          left: lensX - radius,
          top: lensY - radius,
          width: radius * 2,
          height: radius * 2,
          borderRadius: "50%",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
          zIndex: 20,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: radius - lensX * zoom,
            top: radius - lensY * zoom,
            width: 1920,
            height: 1080,
            transform: `scale(${zoom})`,
            transformOrigin: "0 0",
          }}
        >
          {renderScene()}
        </div>
        {/* Crisp glass specular reflection & inner rim shade */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 30% 26%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 36%, rgba(20,33,61,0.08) 88%, rgba(20,33,61,0.22) 100%)",
            boxShadow: "inset 0 0 0 11px #1E293B, inset 0 0 0 15px rgba(255,255,255,0.32)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Physical rim & ergonomic matte-black handle SVG */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, zIndex: 24, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="lensRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="45%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {/* Neck connector */}
        <line
          x1={hx0 - Math.cos(rad) * 4}
          y1={hy0 - Math.sin(rad) * 4}
          x2={hx0 + Math.cos(rad) * 46}
          y2={hy0 + Math.sin(rad) * 46}
          stroke="#94A3B8"
          strokeWidth={24}
          strokeLinecap="round"
        />
        {/* Matte black handle */}
        <line
          x1={hx0 + Math.cos(rad) * 34}
          y1={hy0 + Math.sin(rad) * 34}
          x2={hx1}
          y2={hy1}
          stroke="#0F172A"
          strokeWidth={34}
          strokeLinecap="round"
        />
        {/* Subtle handle highlight */}
        <line
          x1={hx0 + Math.cos(rad) * 44}
          y1={hy0 + Math.sin(rad) * 44}
          x2={hx1 - Math.cos(rad) * 24}
          y2={hy1 - Math.sin(rad) * 24}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={8}
          strokeLinecap="round"
        />
        {/* Outer rim ring */}
        <circle
          cx={lensX}
          cy={lensY}
          r={radius + 5}
          fill="none"
          stroke="url(#lensRimGrad)"
          strokeWidth={16}
        />
        {/* Subtle top-left glass crescent glint */}
        <path
          d={`M ${lensX - radius * 0.62} ${lensY - radius * 0.36} A ${radius * 0.76} ${radius * 0.76} 0 0 1 ${lensX + radius * 0.16} ${lensY - radius * 0.72}`}
          fill="none"
          stroke="rgba(255,255,255,0.62)"
          strokeWidth={9}
          strokeLinecap="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

/** Slanted coral-red pop stamp slamming down with spring overshoot */
export const PopStamp: React.FC<{
  text: string;
  delayFrames?: number;
  rotateDeg?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, delayFrames = 0, rotateDeg = -13, color = POP_PALETTE.coral, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - delayFrames;
  if (local < 0) return null;
  const slam = spring({ frame: local, fps, config: { damping: 11, stiffness: 240 } });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        border: `6px solid ${color}`,
        borderRadius: 16,
        padding: "10px 26px",
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        color,
        fontSize: 40,
        fontWeight: 900,
        fontFamily: POP_FONT,
        letterSpacing: "0.06em",
        boxShadow: "0 12px 26px rgba(244, 63, 94, 0.24)",
        transform: `rotate(${rotateDeg}deg) scale(${interpolate(slam, [0, 1], [2.15, 1])})`,
        opacity: interpolate(slam, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        ...style,
      }}
    >
      <span>★</span>
      <span>{text}</span>
      <span>★</span>
    </div>
  );
};

/** Playful tilted lemon-yellow pop sticker */
export const PopSticker: React.FC<{
  text: string;
  delayFrames?: number;
  rotateDeg?: number;
  bg?: string;
  style?: React.CSSProperties;
}> = ({ text, delayFrames = 0, rotateDeg = -8, bg = POP_PALETTE.lemon, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - delayFrames;
  if (local < 0) return null;
  const pop = spring({ frame: local, fps, config: { damping: 12, stiffness: 220 } });

  return (
    <div
      style={{
        display: "inline-block",
        backgroundColor: bg,
        color: POP_PALETTE.navy,
        border: `3px solid ${POP_PALETTE.navy}`,
        borderRadius: 16,
        padding: "8px 20px",
        fontSize: 24,
        fontWeight: 900,
        fontFamily: POP_FONT,
        boxShadow: `5px 5px 0px ${POP_PALETTE.navy}`,
        transform: `rotate(${rotateDeg}deg) scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
        opacity: interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: "clamp" }),
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Animated translucent marker highlighter sweeping across a key phrase */
export const PopHighlighter: React.FC<{
  children: React.ReactNode;
  startFrame: number;
  durationFrames?: number;
  color?: string;
}> = ({ children, startFrame, durationFrames = 14, color = "rgba(250, 204, 21, 0.58)" }) => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 4px" }}>
      <span
        style={{
          position: "absolute",
          left: 0,
          bottom: 2,
          height: "62%",
          width: `${pct}%`,
          backgroundColor: color,
          borderRadius: 4,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Signature floating circular white-bordered Picture-in-Picture live presenter bubble */
export const PopCircularHostPiP: React.FC<{
  videoSrc: string;
  size?: number;
  startFromFrames?: number;
  volume?: number;
  objectPosition?: string;
  zoom?: number;
  style?: React.CSSProperties;
}> = ({
  videoSrc,
  size = 340,
  startFromFrames = 0,
  volume = 1,
  objectPosition = "49% 28%",
  zoom = 1.48,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: "8px solid #FFFFFF",
        boxShadow: `0 20px 44px rgba(15, 23, 42, 0.34), 0 0 0 3.5px ${POP_PALETTE.navy}`,
        overflow: "hidden",
        backgroundColor: "#141016",
        transform: `scale(${interpolate(pop, [0, 1], [0.55, 1])})`,
        opacity: interpolate(pop, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        ...style,
      }}
    >
      <Video
        src={staticFile(videoSrc)}
        startFrom={startFromFrames}
        volume={volume}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${zoom})`,
          transformOrigin: objectPosition,
        }}
      />
    </div>
  );
};

/** Split a longer narration sentence into crisp natural single-line clauses proportioned across speaking duration */
export function splitTimedClauses(
  text: string,
  totalSec: number,
  maxChars = 22,
): Array<{ startSec: number; endSec: number; text: string }> {
  const rawParts = text
    .split(/(?<=[，。！？；：])/)
    .map((s) => s.replace(/[，。；：]$/, "").trim())
    .filter(Boolean);

  // Merge overly tiny fragments (<7 chars) with neighbor when combined <= maxChars + 2
  const merged: string[] = [];
  for (const part of rawParts) {
    if (merged.length > 0 && (merged[merged.length - 1].length < 7 || part.length < 7) && merged[merged.length - 1].length + part.length + 1 <= maxChars + 3) {
      merged[merged.length - 1] = `${merged[merged.length - 1]}，${part}`;
    } else {
      merged.push(part);
    }
  }

  const finalParts = merged.length ? merged : [text.trim()];
  const totalWeight = finalParts.reduce((sum, s) => sum + Math.max(1, s.length), 0);
  let cursor = 0;
  return finalParts.map((clause, i) => {
    const share = (Math.max(1, clause.length) / totalWeight) * totalSec;
    const startSec = cursor;
    const endSec = i === finalParts.length - 1 ? totalSec : cursor + share;
    cursor = endSec;
    return { startSec, endSec, text: clause };
  });
}

/** Pick active crisp single-line clause for a cue at local frame */
export function getActiveCueClause(text: string, localFrame: number, speakingFrames: number, fps = 24): string {
  const totalSec = Math.max(0.5, speakingFrames / fps);
  const clauses = splitTimedClauses(text, totalSec, 23);
  const t = Math.min(totalSec - 0.001, Math.max(0, localFrame / fps));
  const hit = clauses.find((c) => t >= c.startSec && t < c.endSec) ?? clauses[clauses.length - 1];
  return hit?.text ?? text;
}

/** Clean high-contrast bottom-center Bilibili/YouTube editorial subtitle */
export const BriefingSubtitle: React.FC<{
  text: string;
  maxCharsPerLine?: number;
  bottom?: number;
}> = ({ text, maxCharsPerLine = 26, bottom = 26 }) => {
  if (!text.trim()) return null;
  const lines = splitBalancedLines(text, maxCharsPerLine);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 90,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.80)",
          padding: "8px 28px",
          borderRadius: 12,
          backdropFilter: "blur(6px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.34)",
          maxWidth: "86%",
          textAlign: "center",
        }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: POP_FONT,
              fontSize: 33,
              fontWeight: 700,
              color: "#FFFFFF",
              lineHeight: 1.35,
              letterSpacing: "0.03em",
              textShadow: "0 2px 6px rgba(0,0,0,0.7)",
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
