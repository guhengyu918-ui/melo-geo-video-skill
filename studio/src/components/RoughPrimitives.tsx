import React, { useMemo } from "react";
import rough from "roughjs";
import type { Drawable } from "roughjs/bin/core";

const generator = rough.generator();

function drawableToPaths(drawable: Drawable): Array<{ d: string; stroke: string; strokeWidth: number; fill: string }> {
  const paths = generator.toPaths(drawable);
  return paths.map((p) => ({
    d: p.d,
    stroke: p.stroke || "none",
    strokeWidth: p.strokeWidth ?? 2,
    fill: p.fill || "none",
  }));
}

/**
 * 确定性 Rough.js 手绘矩形卡片：带渐进描边动画（模拟在白板上实时画出来的笔触）
 */
export const RoughBox: React.FC<{
  width: number;
  height: number;
  stroke: string;
  fill?: string;
  fillStyle?: "solid" | "hachure" | "cross-hatch" | "zigzag";
  roughness?: number;
  strokeWidth?: number;
  seed?: number;
  progress?: number; // 0..1 progressive stroke reveal
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  width,
  height,
  stroke,
  fill = "transparent",
  fillStyle = "solid",
  roughness = 1.3,
  strokeWidth = 2.2,
  seed = 7,
  progress = 1,
  style,
  children,
}) => {
  const paths = useMemo(() => {
    const pad = 4;
    const d = generator.rectangle(pad, pad, Math.max(8, width - pad * 2), Math.max(8, height - pad * 2), {
      stroke,
      fill: fill === "transparent" ? undefined : fill,
      fillStyle,
      roughness,
      strokeWidth,
      seed,
      bowing: 1.1,
    });
    return drawableToPaths(d);
  }, [width, height, stroke, fill, fillStyle, roughness, strokeWidth, seed]);

  const clamped = Math.max(0, Math.min(1, progress));
  const perimeter = (width + height) * 2.4;

  return (
    <div style={{ position: "relative", width, height, ...style }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
      >
        {paths.map((p, i) => {
          const isFill = p.fill !== "none" && p.stroke === "none";
          return (
            <path
              key={i}
              d={p.d}
              fill={p.fill}
              stroke={p.stroke}
              strokeWidth={p.strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={isFill ? Math.min(1, clamped * 1.35) : 1}
              strokeDasharray={isFill ? undefined : perimeter}
              strokeDashoffset={isFill ? undefined : perimeter * (1 - clamped)}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          opacity: Math.max(0, Math.min(1, (clamped - 0.12) / 0.55)),
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * 手绘箭头（支持水平或垂直方向，带实时拉线绘制动效）
 */
export const RoughArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth?: number;
  roughness?: number;
  seed?: number;
  progress?: number;
  dashed?: boolean;
}> = ({ x1, y1, x2, y2, stroke, strokeWidth = 2.4, roughness = 1.2, seed = 13, progress = 1, dashed = false }) => {
  const { linePaths, headPath, length } = useMemo(() => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);
    const headLen = 13;
    const a1 = angle - Math.PI / 6;
    const a2 = angle + Math.PI / 6;
    const hx1 = x2 - headLen * Math.cos(a1);
    const hy1 = y2 - headLen * Math.sin(a1);
    const hx2 = x2 - headLen * Math.cos(a2);
    const hy2 = y2 - headLen * Math.sin(a2);

    const line = generator.line(x1, y1, x2, y2, {
      stroke,
      strokeWidth,
      roughness,
      seed,
      strokeLineDash: dashed ? [8, 7] : undefined,
    });
    const head1 = generator.line(x2, y2, hx1, hy1, { stroke, strokeWidth, roughness: roughness * 0.7, seed: seed + 1 });
    const head2 = generator.line(x2, y2, hx2, hy2, { stroke, strokeWidth, roughness: roughness * 0.7, seed: seed + 2 });

    return {
      linePaths: drawableToPaths(line),
      headPath: [...drawableToPaths(head1), ...drawableToPaths(head2)],
      length: len * 1.4,
    };
  }, [x1, y1, x2, y2, stroke, strokeWidth, roughness, seed, dashed]);

  const clamped = Math.max(0, Math.min(1, progress));
  const headOpacity = clamped > 0.7 ? Math.min(1, (clamped - 0.7) / 0.3) : 0;

  return (
    <g>
      {linePaths.map((p, i) => (
        <path
          key={`l-${i}`}
          d={p.d}
          fill="none"
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={dashed ? "8 7" : length}
          strokeDashoffset={dashed ? 0 : length * (1 - clamped)}
          opacity={dashed ? clamped : 1}
        />
      ))}
      {headPath.map((p, i) => (
        <path
          key={`h-${i}`}
          d={p.d}
          fill="none"
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap="round"
          opacity={headOpacity}
        />
      ))}
    </g>
  );
};

/**
 * 荧光笔刷高亮底色条（参考《GPT-6.3》论文重点扫过动效）
 */
export const MarkerHighlight: React.FC<{
  color: string;
  progress: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ color, progress, children, style }) => {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 8px", ...style }}>
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 2,
          height: "44%",
          background: color,
          opacity: 0.62,
          borderRadius: 4,
          transformOrigin: "left center",
          transform: `scaleX(${clamped}) rotate(-0.8deg)`,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/**
 * 手绘红圈/绿圈强调（参考《GPT-6.3》把关键数字圈起来的动效）
 */
export const RoughCircleBadge: React.FC<{
  width: number;
  height: number;
  stroke: string;
  progress: number;
  seed?: number;
}> = ({ width, height, stroke, progress, seed = 21 }) => {
  const paths = useMemo(() => {
    const d = generator.ellipse(width / 2, height / 2, width - 6, height - 6, {
      stroke,
      strokeWidth: 2.8,
      roughness: 1.5,
      seed,
    });
    return drawableToPaths(d);
  }, [width, height, stroke, seed]);

  const clamped = Math.max(0, Math.min(1, progress));
  const perim = (width + height) * 2.5;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
    >
      {paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill="none"
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={perim}
          strokeDashoffset={perim * (1 - clamped)}
        />
      ))}
    </svg>
  );
};

/**
 * 胶带贴纸（参考《黄仁勋碎碎念》和《GPT-6.3》贴在卡片顶部的半透明和纸胶带）
 */
export const MaskingTape: React.FC<{
  color: string;
  width?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ color, width = 76, rotate = -2.5, style }) => (
  <div
    style={{
      width,
      height: 20,
      background: color,
      transform: `rotate(${rotate}deg)`,
      clipPath: "polygon(3% 0%, 97% 4%, 100% 94%, 0% 100%)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
      ...style,
    }}
  />
);
