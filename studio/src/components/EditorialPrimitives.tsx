import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/** Clean hardware silhouette presenting real live h.51melo.com / 51melo.com captures (ZERO fake green chat UI!) */
export const RealLivePhone: React.FC<{
  src: string;
  width: number;
  height: number;
  rotate?: number;
  zoom?: number;
  panY?: number;
  borderColor?: string;
  shadowColor?: string;
  objectPosition?: string;
}> = ({
  src,
  width,
  height,
  rotate = 0,
  zoom = 1,
  panY = 0,
  borderColor = "#181026",
  shadowColor = "rgba(20,12,32,0.34)",
  objectPosition = "top center",
}) => (
  <div
    style={{
      width,
      height,
      borderRadius: Math.round(width * 0.115),
      background: "#121016",
      padding: Math.max(7, Math.round(width * 0.026)),
      border: `3px solid ${borderColor}`,
      boxShadow: `10px 14px 28px ${shadowColor}`,
      transform: `rotate(${rotate}deg)`,
      overflow: "hidden",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: Math.round(width * 0.09),
        overflow: "hidden",
        background: "#050506",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${zoom}) translateY(${panY}px)`,
        }}
      />
    </div>
  </div>
);

/** Authentic 51melo.com midnight film-grain spinning 33-RPM reflective vinyl bridge (pure atomic component) */
export const MidnightVinylStage: React.FC<{
  coverSrc: string;
  songTitle: string;
  lyricLine: string;
  accentGlow?: string;
  caption?: string;
  vertical?: boolean;
}> = ({
  coverSrc,
  songTitle,
  lyricLine,
  accentGlow = "rgba(255, 168, 92, 0.24)",
  caption = "MELO 真实生成原声",
  vertical = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const rot = (frame / fps) * 68;
  const vinylSize = vertical ? 460 : 380;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#050506",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: vertical ? 42 : 28,
        fontFamily: "'PingFang SC', 'Noto Sans SC', sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Single subtle OKLCH-style mood glow */}
      <div
        style={{
          position: "absolute",
          width: vertical ? 960 : 1200,
          height: vertical ? 960 : 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentGlow} 0%, rgba(5,5,6,0) 68%)`,
          transform: `scale(${1 + Math.sin(frame * 0.08) * 0.06})`,
        }}
      />

      {caption ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            color: "rgba(255,244,224,0.72)",
            fontSize: vertical ? 28 : 24,
            fontWeight: 600,
            letterSpacing: "0.14em",
            opacity: enter,
          }}
        >
          {caption}
        </div>
      ) : null}

      {/* Reflective 33-RPM vinyl disc */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: vinylSize,
          height: vinylSize,
          borderRadius: "50%",
          background:
            "repeating-radial-gradient(circle at center, #111114 0px, #111114 3px, #1d1d22 4px, #0b0b0d 6px)",
          boxShadow: "0 28px 80px rgba(0,0,0,0.75), inset 0 0 0 2px rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${interpolate(enter, [0, 1], [0.84, 1])}) rotate(${rot}deg)`,
        }}
      >
        {/* Soft specular sheen across vinyl grooves */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "conic-gradient(from 35deg, rgba(255,255,255,0.14) 0deg 26deg, transparent 55deg 180deg, rgba(255,255,255,0.1) 205deg 225deg, transparent 255deg 360deg)",
          }}
        />
        <div
          style={{
            width: Math.round(vinylSize * 0.44),
            height: Math.round(vinylSize * 0.44),
            borderRadius: "50%",
            overflow: "hidden",
            border: "4px solid #0B0B0D",
            boxShadow: "0 0 0 2px rgba(255,255,255,0.14)",
          }}
        >
          <Img src={staticFile(coverSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div
          style={{
            position: "absolute",
            width: 18,
            height: 18,
            borderRadius: "50%",
            backgroundColor: "#050506",
            border: "2px solid rgba(255,255,255,0.22)",
          }}
        />
      </div>

      {/* Song title & poetic lyric */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          padding: "0 64px",
          textAlign: "center",
          opacity: enter,
        }}
      >
        <div style={{ color: "#FFFFFF", fontSize: vertical ? 54 : 44, fontWeight: 800, letterSpacing: "0.02em" }}>
          {songTitle}
        </div>
        <div style={{ color: "rgba(255,234,196,0.88)", fontSize: vertical ? 32 : 26, fontWeight: 500, lineHeight: 1.45 }}>
          {lyricLine}
        </div>
        {/* Clean animated minimal EQ bars */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 42, marginTop: 8 }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const h = 10 + Math.abs(Math.sin(frame * 0.24 + i * 0.72)) * 30;
            return (
              <div
                key={i}
                style={{
                  width: 6,
                  height: h,
                  borderRadius: 4,
                  backgroundColor: "rgba(255, 224, 150, 0.85)",
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Subtle cinematic vignette & film grain overlay */
export const FilmGrainOverlay: React.FC<{ vignetteOpacity?: number }> = ({ vignetteOpacity = 0.36 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at center, transparent 54%, rgba(6,5,8,${vignetteOpacity}) 100%)`,
    }}
  />
);
