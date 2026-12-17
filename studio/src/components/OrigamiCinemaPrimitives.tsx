import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

/**
 * 05 · 复古几何纸艺电影散文（Origami Editorial Cinema）可复用原子视觉积木库
 * 核心纪律：本文件只提供材质、调色盘、几何折纸基础原语、复古落日圆盘、粒子球与电影级克制字体，
 * 不包含任何单期文案与固定分镜坐标——每期新视频必须在 studio/src/episodes/<slug>.tsx 独立原创！
 */

export const ORIGAMI_PALETTE = {
  midnight: "#0B1D2A",
  deepSlate: "#122B3B",
  slateTeal: "#1E4354",
  mutedTeal: "#356B7A",
  paleTeal: "#6BA4AE",
  cinnabar: "#DF482E",
  cinnabarLight: "#F26144",
  cinnabarDark: "#A32A18",
  gold: "#E2B56C",
  goldBright: "#F5D79E",
  goldMuted: "#B68848",
  parchment: "#EFE3CE",
  parchmentDeep: "#DFCFAF",
  ochre: "#C77944",
  mahogany: "#5C2A1E",
  ink: "#15232E",
  ivory: "#FAF3E4",
} as const;

export const ORIGAMI_SERIF = '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif';
export const ORIGAMI_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

/** 全局博物馆级棉纸质感层 + 柔光暗角 + 极轻浮尘（让扁平几何彻底告别廉价矢量感） */
export const ArchivalPaperGrade: React.FC<{
  paperTextureSrc?: string;
  grainOpacity?: number;
  vignetteOpacity?: number;
  dustCount?: number;
  dustColor?: string;
}> = ({
  paperTextureSrc = "art/orig05a_paper_grain.jpg",
  grainOpacity = 0.17,
  vignetteOpacity = 0.42,
  dustCount = 26,
  dustColor = "rgba(245, 224, 184, 0.45)",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Tactile archival cotton paper grain */}
      <Img
        src={staticFile(paperTextureSrc)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: grainOpacity,
          mixBlendMode: "soft-light",
        }}
      />

      {/* Subtle warm atmospheric floating dust motes */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        {Array.from({ length: dustCount }).map((_, i) => {
          const seed = i * 97 + 13;
          const baseX = (seed * 173) % width;
          const baseY = (seed * 251) % height;
          const driftX = Math.sin(frame * 0.014 + i * 1.3) * 28;
          const driftY = -((frame * (0.28 + (i % 4) * 0.14) + baseY) % (height + 40)) + height + 20;
          const r = 1.4 + (i % 3) * 1.1;
          const op = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.04 + i * 2.1));
          return <circle key={i} cx={baseX + driftX} cy={driftY} r={r} fill={dustColor} opacity={op} />;
        })}
      </svg>

      {/* Soft cinematic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at center, transparent 48%, rgba(6, 13, 20, ${vignetteOpacity}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** 标志性复古蚀刻横纹太阳/满月圆盘（带大气辉光） */
export const RetroScanlineOrb: React.FC<{
  cx: number;
  cy: number;
  r: number;
  variant?: "moon" | "sunset" | "dawn";
  glowIntensity?: number;
  scanlineCount?: number;
  idSuffix?: string;
}> = ({
  cx,
  cy,
  r,
  variant = "sunset",
  glowIntensity = 0.45,
  scanlineCount = 16,
  idSuffix = "orb",
}) => {
  const gradId = `orbGrad_${idSuffix}`;
  const clipId = `orbClip_${idSuffix}`;
  const haloId = `orbHalo_${idSuffix}`;

  const colors =
    variant === "moon"
      ? { top: "#FAF0D7", mid: "#EBD2A3", bot: "#C99F67", halo: "#F3D9A6", line: "rgba(18, 43, 59, 0.22)" }
      : variant === "dawn"
        ? { top: "#FFF2CE", mid: "#F2BC73", bot: "#DC6E3C", halo: "#F5C47C", line: "rgba(92, 42, 30, 0.22)" }
        : { top: "#FBE5B2", mid: "#EA9D55", bot: "#CF4E33", halo: "#ED9B52", line: "rgba(20, 30, 42, 0.24)" };

  return (
    <g>
      <defs>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={colors.halo} stopOpacity={glowIntensity} />
          <stop offset="55%" stopColor={colors.halo} stopOpacity={glowIntensity * 0.28} />
          <stop offset="100%" stopColor={colors.halo} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colors.top} />
          <stop offset="55%" stopColor={colors.mid} />
          <stop offset="100%" stopColor={colors.bot} />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* Atmospheric halo */}
      <circle cx={cx} cy={cy} r={r * 2.15} fill={`url(#${haloId})`} />
      {/* Thin concentric orbit ring */}
      <circle cx={cx} cy={cy} r={r * 1.12} fill="none" stroke={colors.top} strokeWidth={1.2} opacity={0.28} />

      {/* Main disc */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />

      {/* Subtle architectural scanline etchings across lower two-thirds */}
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: scanlineCount }).map((_, i) => {
          const t = i / (scanlineCount - 1);
          const y = cy - r * 0.15 + t * r * 1.18;
          const h = 1.2 + t * 3.4;
          return <rect key={i} x={cx - r} y={y} width={r * 2} height={h} fill={colors.line} />;
        })}
      </g>
    </g>
  );
};

/**
 * 多面体折纸飞雀（可参数化控制展翼相位、朝向、颜色与尾羽音符星尘）
 * 注意：此组件为本期原创的「朱砂折纸音符雀」原语，其他剧集可自由创造不同折纸意象（纸帆/音符蝶/纸灯等）。
 */
export const OrigamiSongbird: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  flapPhase?: number;
  flipX?: boolean;
  primary?: string;
  light?: string;
  dark?: string;
  trail?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rotation = 0,
  flapPhase = 0,
  flipX = false,
  primary = ORIGAMI_PALETTE.cinnabar,
  light = ORIGAMI_PALETTE.cinnabarLight,
  dark = ORIGAMI_PALETTE.cinnabarDark,
  trail = false,
}) => {
  const wingLift = Math.sin(flapPhase) * 28;
  const backWingLift = Math.sin(flapPhase - 0.55) * 22;
  const tailBob = Math.cos(flapPhase) * 6;
  const sx = flipX ? -scale : scale;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${sx}, ${scale})`}>
      {/* Optional delicate golden trail dust */}
      {trail &&
        Array.from({ length: 7 }).map((_, i) => {
          const tx = -74 - i * 24;
          const ty = 8 + Math.sin(flapPhase - i * 0.7) * (6 + i * 2);
          const op = Math.max(0, 0.72 - i * 0.1);
          return (
            <circle
              key={i}
              cx={tx}
              cy={ty}
              r={Math.max(1.2, 3.6 - i * 0.35)}
              fill={ORIGAMI_PALETTE.goldBright}
              opacity={op}
            />
          );
        })}

      {/* Far wing (darker facet behind body) */}
      <polygon
        points={`-16,-6 14,-22 ${-8 - backWingLift * 0.25},${-54 - backWingLift} -36,-14`}
        fill={dark}
      />

      {/* Tail ribbon facet */}
      <polygon points={`-36,4 -72,${-12 + tailBob} -58,${14 + tailBob} -20,14`} fill={dark} />
      <polygon points={`-36,4 -72,${-12 + tailBob} -46,${2 + tailBob * 0.5}`} fill={primary} />

      {/* Lower chest & belly facet */}
      <polygon points={`-36,4 18,-10 38,4 6,22 -24,16`} fill={primary} />
      <polygon points={`6,22 38,4 22,-2 -12,14`} fill={dark} opacity={0.48} />

      {/* Neck & geometric crest head + beak */}
      <polygon points={`18,-10 42,-28 52,-14 38,4`} fill={light} />
      <polygon points={`42,-28 66,-18 52,-14`} fill={ORIGAMI_PALETTE.goldBright} />
      <polygon points={`42,-28 52,-14 36,-10`} fill={primary} />

      {/* Near primary folded wing (bright top plane + mid shaded bevel) */}
      <polygon
        points={`-18,0 24,-8 ${-6 + wingLift * 0.18},${-66 - wingLift} -42,${-26 - wingLift * 0.55}`}
        fill={light}
      />
      <polygon
        points={`-18,0 24,-8 ${-6 + wingLift * 0.18},${-66 - wingLift}`}
        fill={primary}
        opacity={0.42}
      />

      {/* Crisp paper crease highlight */}
      <polyline
        points={`-42,${-26 - wingLift * 0.55} -18,0 38,4 52,-14`}
        fill="none"
        stroke="rgba(255, 240, 215, 0.34)"
        strokeWidth={1.2}
      />
    </g>
  );
};

/** 多面体朱砂折纸纸船（用于风浪/夜海意象） */
export const OrigamiBoat: React.FC<{
  x: number;
  y: number;
  scale?: number;
  tilt?: number;
}> = ({ x, y, scale = 1, tilt = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${tilt}) scale(${scale})`}>
    {/* Center paper sail pyramid */}
    <polygon points="-28,6 0,-48 16,6" fill={ORIGAMI_PALETTE.cinnabarLight} />
    <polygon points="0,-48 32,6 16,6" fill={ORIGAMI_PALETTE.cinnabar} />
    {/* Hull front left & right facets */}
    <polygon points="-64,-6 0,24 -42,26" fill={ORIGAMI_PALETTE.cinnabarDark} />
    <polygon points="64,-6 0,24 42,26" fill={ORIGAMI_PALETTE.cinnabar} />
    <polygon points="-64,-6 0,24 64,-6 0,6" fill={ORIGAMI_PALETTE.cinnabarLight} />
    {/* Crisp paper rim */}
    <line x1="-64" y1="-6" x2="0" y2="24" stroke="rgba(255,242,220,0.45)" strokeWidth={1.2} />
    <line x1="0" y1="-48" x2="0" y2="24" stroke="rgba(255,242,220,0.35)" strokeWidth={1.1} />
  </g>
);

/** 帧确定性 3D 斐波那契粒子球（支持流畅自转 + 爆炸散射为金色星河声波） */
export const ParticleSphereField: React.FC<{
  cx: number;
  cy: number;
  radius: number;
  frame: number;
  explodeProgress?: number; // 0 = intact rotating sphere, 0..1 = expanding into golden soundwave galaxy
  count?: number;
}> = ({ cx, cy, radius, frame, explodeProgress = 0, count = 240 }) => {
  const rotY = frame * 0.022;
  const rotX = 0.28 + Math.sin(frame * 0.015) * 0.14;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const ease = explodeProgress * explodeProgress * (3 - 2 * explodeProgress);

  const dots: Array<{ x: number; y: number; z: number; r: number; color: string; op: number }> = [];

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const y0 = 1 - 2 * t;
    const radAtY = Math.sqrt(Math.max(0, 1 - y0 * y0));
    const theta = goldenAngle * i;
    const x0 = Math.cos(theta) * radAtY;
    const z0 = Math.sin(theta) * radAtY;

    // Breathing ripple on sphere surface
    const pulse = 1 + Math.sin(y0 * 5 + frame * 0.09) * 0.07;

    // Rotate Y then X
    const x1 = x0 * cosY - z0 * sinY;
    const z1 = x0 * sinY + z0 * cosY;
    const y2 = y0 * cosX - z1 * sinX;
    const z2 = y0 * sinX + z1 * cosX;

    // Intact 3D sphere projection
    const sx = cx + x1 * radius * pulse;
    const sy = cy + y2 * radius * pulse;

    // Exploded target: sweeping golden musical wave across the whole widescreen
    const waveX = cx + (t - 0.5) * 1620 + Math.sin(i * 1.9) * 58;
    const waveBand = (i % 5) - 2;
    const waveY =
      cy +
      Math.sin((t - 0.5) * Math.PI * 3.6 + frame * 0.075) * (130 + waveBand * 24) +
      Math.cos(i * 0.8 + frame * 0.04) * 32;

    const px = sx + (waveX - sx) * ease;
    const py = sy + (waveY - sy) * ease;
    const depth = (z2 + 1) / 2; // 0 back, 1 front
    const dotR = (2.1 + depth * 3.1) * (1 - ease * 0.15) + (i % 9 === 0 ? 1.4 : 0);
    const color =
      i % 11 === 0
        ? ORIGAMI_PALETTE.cinnabarLight
        : i % 3 === 0
          ? ORIGAMI_PALETTE.goldBright
          : ORIGAMI_PALETTE.ivory;
    const op = (0.28 + depth * 0.72) * (1 - ease * 0.12);

    dots.push({ x: px, y: py, z: z2, r: dotR, color, op });
  }

  dots.sort((a, b) => a.z - b.z);

  return (
    <g>
      {dots.map((d, idx) => (
        <circle key={idx} cx={d.x} cy={d.y} r={d.r} fill={d.color} opacity={d.op} />
      ))}
    </g>
  );
};

/** 电影级复古宋体大金句排版（极细古铜线 + 留白，拒绝塑料圆角卡片） */
export const EditorialSerifTitle: React.FC<{
  line1: string;
  line2?: string;
  eyebrow?: string;
  enterFrame: number;
  highlightSecondLine?: boolean;
}> = ({ line1, line2, eyebrow, enterFrame, highlightSecondLine = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterFrame);
  const p1 = spring({ frame: local, fps, config: { damping: 20, stiffness: 90 } });
  const p2 = spring({ frame: Math.max(0, local - 14), fps, config: { damping: 20, stiffness: 85 } });
  const lineW = interpolate(p1, [0, 1], [0, 320]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 24,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontFamily: ORIGAMI_SANS,
            fontSize: 22,
            letterSpacing: "0.28em",
            color: ORIGAMI_PALETTE.gold,
            opacity: p1 * 0.88,
            fontWeight: 500,
          }}
        >
          {eyebrow}
        </div>
      )}

      <div
        style={{
          width: lineW,
          height: 1.5,
          background: `linear-gradient(90deg, transparent, ${ORIGAMI_PALETTE.gold}, transparent)`,
          opacity: 0.75,
        }}
      />

      <div
        style={{
          fontFamily: ORIGAMI_SERIF,
          fontSize: 74,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: ORIGAMI_PALETTE.ivory,
          opacity: p1,
          transform: `translateY(${interpolate(p1, [0, 1], [22, 0])}px)`,
          textShadow: "0 8px 34px rgba(0, 0, 0, 0.55)",
        }}
      >
        {line1}
      </div>

      {line2 && (
        <div
          style={{
            fontFamily: ORIGAMI_SERIF,
            fontSize: 74,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: highlightSecondLine ? ORIGAMI_PALETTE.goldBright : ORIGAMI_PALETTE.ivory,
            opacity: p2,
            transform: `translateY(${interpolate(p2, [0, 1], [22, 0])}px)`,
            textShadow: "0 8px 34px rgba(0, 0, 0, 0.55)",
          }}
        >
          {line2}
        </div>
      )}

      <div
        style={{
          width: lineW,
          height: 1.5,
          background: `linear-gradient(90deg, transparent, ${ORIGAMI_PALETTE.gold}, transparent)`,
          opacity: 0.75,
        }}
      />
    </div>
  );
};

export interface CinemaCue {
  id: string;
  text: string;
  audioFile?: string;
  startSec?: number;
  durationSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

/** 克制电影底部单行暖白字幕（对齐参考片《Astra6.3》审美：纯净无框、字号得体、随标点流畅分段） */
export const CinemaBottomSubtitle: React.FC<{
  cues: CinemaCue[];
  frame: number;
  hide?: boolean;
  darkText?: boolean;
}> = ({ cues, frame, hide = false, darkText = false }) => {
  if (hide) return null;
  const active = cues.find((c) => {
    const st = c.startFrame ?? 0;
    const sp = c.speakingFrames ?? c.totalFrames ?? 60;
    return frame >= st && frame < st + sp + 5;
  });
  if (!active) return null;

  const st = active.startFrame ?? 0;
  const sp = Math.max(12, active.speakingFrames ?? 60);
  const segs = active.text
    .split(/(?<=[，。！？—、])/)
    .map((s) => s.trim())
    .filter(Boolean);

  let shown = active.text;
  if (segs.length > 1) {
    const totalLen = segs.reduce((a, s) => a + s.length, 0) || 1;
    const ratio = Math.min(0.999, Math.max(0, (frame - st) / sp));
    let acc = 0;
    for (const seg of segs) {
      acc += seg.length / totalLen;
      if (ratio < acc) {
        shown = seg;
        break;
      }
    }
  }

  const cleaned = shown.replace(/[，。—、]+$/, "");
  const lines = splitBalancedLines(cleaned, 20);

  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: 52,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: ORIGAMI_SANS,
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: "0.04em",
            color: darkText ? "#192630" : "#F8F3E8",
            textShadow: darkText
              ? "0 2px 10px rgba(244, 234, 214, 0.9)"
              : "0 2px 14px rgba(4, 10, 16, 0.92), 0 0 4px rgba(4, 10, 16, 0.85)",
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

/** 柔和叠化场次包壳（避免硬切突兀，保持电影散文流动感） */
export const SceneLayer: React.FC<{
  start: number;
  end: number;
  fadeIn?: number;
  fadeOut?: number;
  children: React.ReactNode;
}> = ({ start, end, fadeIn = 12, fadeOut = 12, children }) => {
  const frame = useCurrentFrame();
  if (frame < start - fadeIn || frame > end + fadeOut) return null;
  const opIn = fadeIn > 0 ? interpolate(frame, [start - fadeIn, start], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const opOut = fadeOut > 0 ? interpolate(frame, [end, end + fadeOut], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const opacity = Math.min(opIn, opOut);
  if (opacity <= 0.005) return null;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};
