import React, { useMemo } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import rough from "roughjs";
import type { Drawable } from "roughjs/bin/core";

const rc = rough.generator();

function toPaths(d: Drawable): Array<{ d: string; stroke: string; strokeWidth: number; fill: string }> {
  return rc.toPaths(d).map((p) => ({
    d: p.d,
    stroke: p.stroke || "none",
    strokeWidth: p.strokeWidth ?? 2,
    fill: p.fill || "none",
  }));
}

export interface CameraKeyframe {
  /** Frame when camera reaches this target */
  frame: number;
  /** World-space center X that aligns to viewport center */
  x: number;
  /** World-space center Y that aligns to viewport center */
  y: number;
  /** Zoom level (1 = 1:1 world pixels, >1 zoom in, <1 pull back overview) */
  zoom: number;
  /** Optional subtle tilt in degrees */
  rotate?: number;
}

/**
 * 2D 无限画布虚拟摄像机（CameraRig）：
 * 整条片子活在同一张 6400x3600 的连续暖纸白板上，所有切换都是平滑推拉平移（零 PPT 翻页感！）
 */
export const InfiniteCanvasCamera: React.FC<{
  keyframes: CameraKeyframe[];
  worldWidth?: number;
  worldHeight?: number;
  paperColor?: string;
  children: React.ReactNode;
}> = ({ keyframes, worldWidth = 6400, worldHeight = 3600, paperColor = "#F5F2EA", children }) => {
  const frame = useCurrentFrame();
  const { width: vw, height: vh } = useVideoConfig();

  // Compute smoothly eased camera pose across keyframes
  let camX = keyframes[0]?.x ?? 960;
  let camY = keyframes[0]?.y ?? 540;
  let camZoom = keyframes[0]?.zoom ?? 1;
  let camRot = keyframes[0]?.rotate ?? 0;

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
        easing: Easing.bezier(0.42, 0.0, 0.22, 1.0),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      camX = a.x + (b.x - a.x) * t;
      camY = a.y + (b.y - a.y) * t;
      camZoom = a.zoom + (b.zoom - a.zoom) * t;
      camRot = (a.rotate ?? 0) + ((b.rotate ?? 0) - (a.rotate ?? 0)) * t;
      break;
    } else if (frame > b.frame) {
      camX = b.x;
      camY = b.y;
      camZoom = b.zoom;
      camRot = b.rotate ?? 0;
    }
  }

  // Subtle organic camera breathing (micro drift so frame is never dead static)
  const breathX = Math.sin(frame * 0.025) * 3.5;
  const breathY = Math.cos(frame * 0.019) * 2.5;

  // On 9:16 vertical viewport (width 1080 vs 1920), scale camera slightly so horizontal zones fit cleanly
  const viewportScale = vw < vh ? (vw / 1480) : (vw / 1920);
  const effZoom = camZoom * viewportScale;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: paperColor,
        overflow: "hidden",
      }}
    >
      {/* Real organic paper fiber texture overlay (SVG feTurbulence subtle warm matte paper, like 数字黑魔法's GPT-6.3!) */}
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="warmPaperGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
            <feComponentTransfer in="gray" result="soft">
              <feFuncA type="linear" slope="0.065" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      {/* Moving World Layer */}
      <div
        style={{
          position: "absolute",
          left: vw / 2,
          top: vh / 2,
          width: worldWidth,
          height: worldHeight,
          transformOrigin: "0 0",
          transform: `rotate(${camRot}deg) scale(${effZoom}) translate(${-(camX + breathX)}px, ${-(camY + breathY)}px)`,
          willChange: "transform",
        }}
      >
        {/* Ultra-faint architectural dot texture moving WITH the world so viewer feels genuine physical space! */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(30, 34, 40, 0.11) 1.5px, transparent 1.5px)",
            backgroundSize: "46px 46px",
          }}
        />
        {children}
      </div>

      {/* Matte paper grain & soft natural vignette across viewport */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: "url(#warmPaperGrain)",
          pointerEvents: "none",
          zIndex: 30,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 50%, transparent 62%, rgba(186, 173, 146, 0.24) 100%)",
          pointerEvents: "none",
          zIndex: 31,
        }}
      />
    </div>
  );
};

/**
 * 真正像 Excalidraw / 数字黑魔法 的斜线排线填充手绘框（Hachure Fill + 逐笔描边绘制）
 */
export const SketchRect: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  stroke?: string;
  fill?: string;
  fillStyle?: "hachure" | "solid" | "cross-hatch";
  hachureGap?: number;
  strokeWidth?: number;
  roughness?: number;
  seed?: number;
  startFrame: number;
  drawFrames?: number;
  dashed?: boolean;
  children?: React.ReactNode;
}> = ({
  x,
  y,
  w,
  h,
  stroke = "#1E2228",
  fill,
  fillStyle = "hachure",
  hachureGap = 9,
  strokeWidth = 2.6,
  roughness = 1.45,
  seed = 7,
  startFrame,
  drawFrames = 16,
  dashed = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [startFrame, startFrame + drawFrames], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const paths = useMemo(() => {
    const d = rc.rectangle(4, 4, w - 8, h - 8, {
      stroke,
      fill,
      fillStyle,
      hachureAngle: -41,
      hachureGap,
      fillWeight: 1.7,
      strokeWidth,
      roughness,
      seed,
      bowing: 1.2,
      strokeLineDash: dashed ? [10, 8] : undefined,
    });
    return toPaths(d);
  }, [w, h, stroke, fill, fillStyle, hachureGap, strokeWidth, roughness, seed, dashed]);

  if (frame < startFrame - 1) return null;
  const perim = (w + h) * 2.5;

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {paths.map((p, i) => {
          const isOutline = p.stroke === stroke && i === paths.length - 1;
          const dashLen = isOutline ? perim : Math.max(w, h) * 14;
          const pProg = isOutline
            ? Math.min(1, prog * 1.15)
            : interpolate(prog, [0.22, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <path
              key={i}
              d={p.d}
              fill={p.fill}
              stroke={p.stroke}
              strokeWidth={p.strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={dashed ? "10 8" : dashLen}
              strokeDashoffset={dashed ? 0 : dashLen * (1 - pProg)}
              opacity={dashed ? pProg : 1}
            />
          );
        })}
      </svg>
      {children && (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "100%",
            opacity: interpolate(prog, [0.2, 0.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

/**
 * 手绘直线/曲线箭头（支持实时拉线生长，如数字黑魔法的连线逻辑）
 */
export const SketchArrowPath: React.FC<{
  d: string;
  headX: number;
  headY: number;
  headAngleDeg: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  startFrame: number;
  drawFrames?: number;
  approxLength?: number;
}> = ({
  d,
  headX,
  headY,
  headAngleDeg,
  stroke = "#1E2228",
  strokeWidth = 3,
  dashed = false,
  startFrame,
  drawFrames = 16,
  approxLength = 420,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const prog = interpolate(frame, [startFrame, startFrame + drawFrames], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headOp = interpolate(prog, [0.72, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rad = (headAngleDeg * Math.PI) / 180;
  const hl = 15;
  const x1 = headX - hl * Math.cos(rad - 0.52);
  const y1 = headY - hl * Math.sin(rad - 0.52);
  const x2 = headX - hl * Math.cos(rad + 0.52);
  const y2 = headY - hl * Math.sin(rad + 0.52);

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? "10 9" : approxLength}
        strokeDashoffset={dashed ? 0 : approxLength * (1 - prog)}
        opacity={dashed ? prog : 1}
      />
      <path
        d={`M ${x1} ${y1} L ${headX} ${headY} L ${x2} ${y2}`}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={headOp}
      />
    </g>
  );
};

/**
 * 手绘红叉 / 绿勾 / 删除线 / 圈选（逐笔划出来，绝不是静态字体字符！）
 */
export const HandCheckMark: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  startFrame: number;
}> = ({ x, y, size = 40, color = "#1C8C69", startFrame }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const prog = interpolate(frame, [startFrame, startFrame + 9], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      style={{ position: "absolute", left: x, top: y, overflow: "visible" }}
    >
      <path
        d="M 7 23 L 18 34 L 38 9"
        fill="none"
        stroke={color}
        strokeWidth={5.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={70}
        strokeDashoffset={70 * (1 - prog)}
      />
    </svg>
  );
};

export const HandCrossMark: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  startFrame: number;
}> = ({ x, y, size = 38, color = "#CE3E3E", startFrame }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const p1 = interpolate(frame, [startFrame, startFrame + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p2 = interpolate(frame, [startFrame + 4, startFrame + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      style={{ position: "absolute", left: x, top: y, overflow: "visible" }}
    >
      <path d="M 9 9 L 35 35" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={46} strokeDashoffset={46 * (1 - p1)} />
      <path d="M 35 9 L 9 35" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={46} strokeDashoffset={46 * (1 - p2)} />
    </svg>
  );
};

export const HandStrikeLine: React.FC<{
  x: number;
  y: number;
  width: number;
  color?: string;
  startFrame: number;
}> = ({ x, y, width, color = "#CE3E3E", startFrame }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const prog = interpolate(frame, [startFrame, startFrame + 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <svg
      width={width}
      height={24}
      viewBox={`0 0 ${width} 24`}
      style={{ position: "absolute", left: x, top: y, overflow: "visible", pointerEvents: "none" }}
    >
      <path
        d={`M 0 14 Q ${width * 0.5} 7 ${width} 12`}
        fill="none"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeDasharray={width * 1.2}
        strokeDashoffset={width * 1.2 * (1 - prog)}
      />
    </svg>
  );
};

export const HandCircleLoop: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  startFrame: number;
  seed?: number;
}> = ({ x, y, w, h, color = "#D64531", startFrame, seed = 42 }) => {
  const frame = useCurrentFrame();
  const paths = useMemo(() => {
    return toPaths(rc.ellipse(w / 2, h / 2, w - 8, h - 8, { stroke: color, strokeWidth: 4, roughness: 1.6, seed }));
  }, [w, h, color, seed]);
  if (frame < startFrame) return null;
  const prog = interpolate(frame, [startFrame, startFrame + 14], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const perim = (w + h) * 2.6;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ position: "absolute", left: x, top: y, overflow: "visible", pointerEvents: "none" }}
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
          strokeDashoffset={perim * (1 - prog)}
        />
      ))}
    </svg>
  );
};

/**
 * 逐字手写出现动画（模拟边说边写，而非整行生硬淡入）
 */
export const WriteText: React.FC<{
  text: string;
  x: number;
  y: number;
  startFrame: number;
  framesPerChar?: number;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  fontWeight?: number;
  letterSpacing?: string;
  highlightColor?: string;
  highlightStartFrame?: number;
  maxWidth?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  x,
  y,
  startFrame,
  framesPerChar = 1.5,
  fontSize = 46,
  color = "#1C1F24",
  fontFamily = '"GeoHandBrush", "PingFang SC", sans-serif',
  fontWeight = 700,
  letterSpacing = "0.02em",
  highlightColor,
  highlightStartFrame,
  maxWidth,
  style,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const chars = [...text];
  const visibleCount = Math.min(chars.length, Math.max(1, Math.floor((frame - startFrame) / framesPerChar) + 1));
  const hiProg =
    highlightColor && highlightStartFrame !== undefined
      ? interpolate(frame, [highlightStartFrame, highlightStartFrame + 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontSize,
        color,
        fontFamily,
        fontWeight,
        letterSpacing,
        lineHeight: 1.25,
        maxWidth,
        whiteSpace: maxWidth ? "normal" : "nowrap",
        ...style,
      }}
    >
      {highlightColor && hiProg > 0 && (
        <span
          style={{
            position: "absolute",
            left: -8,
            right: -8,
            bottom: 3,
            height: "42%",
            background: highlightColor,
            opacity: 0.56,
            borderRadius: "14px 6px 16px 8px / 8px 12px 6px 10px",
            transformOrigin: "left center",
            transform: `scaleX(${hiProg}) rotate(-0.6deg)`,
            zIndex: 0,
          }}
        />
      )}
      <span style={{ position: "relative", zIndex: 1 }}>{chars.slice(0, visibleCount).join("")}</span>
    </div>
  );
};
