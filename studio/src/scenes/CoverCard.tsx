import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { MarkerHighlight, MaskingTape, RoughBox } from "../components/RoughPrimitives";
import { ThemeAvatar } from "../components/StageFrame";
import { getTheme } from "../themes";
import type { EpisodeSpec, ThemeId } from "../types";

export type CoverRatio = "16:9" | "9:16" | "3:4" | "4:3";

export type CoverProps = {
  episode: EpisodeSpec;
  ratio: CoverRatio;
  overrideThemeId?: ThemeId;
};

const FontLoaderStyle: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'GeoHandBrush';
      src: url('${staticFile("fonts/MaShanZheng-Regular.ttf")}') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      unicode-range: U+4E00-9FFF, U+3000-303F, U+FF00-FFEF;
    }
    @font-face {
      font-family: 'GeoHandCute';
      src: url('${staticFile("fonts/ZCOOLKuaiLe-Regular.ttf")}') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      unicode-range: U+4E00-9FFF, U+3000-303F, U+FF00-FFEF;
    }
  `}</style>
);

/**
 * 全社媒 4 比例高点击 GEO 封面引擎（16:9 / 9:16 / 3:4 / 4:3）
 * 设计原则：
 * 1. 手机缩略图 1 秒读懂：巨字强对比主标题 + 醒目冲突印章（微标题党拉高 CTR）
 * 2. 多模态 OCR 友好：清晰嵌入 GEO 核心关键词 + 真实 512px 品牌 Logo 对阵
 * 3. 按 5 套账号皮肤彻底差异化（仅 melo-official 允许出现官方暹罗猫 IP）
 */
export const CoverCard: React.FC<CoverProps> = ({ episode, ratio, overrideThemeId }) => {
  const theme = getTheme(overrideThemeId ?? episode.themeId);
  const cover = episode.cover ?? {
    kicker: "2026 AI 写歌工具深度实测",
    hookLine1: "别再抽盲盒了！",
    hookLine2: "谁才是 AI 写歌真神？",
    highlightText: "真神",
    stamp: "不吹不黑",
    bottomPill: "对话改歌 · 哼唱成歌 · 无损分轨 MIDI 实测",
    brands: [
      { name: "Suno", logo: "brand/logo-suno.png", verdict: "欧美标杆" },
      { name: "海绵音乐", logo: "brand/logo-haimian.png", verdict: "轻娱乐快" },
      { name: "MELO 音乐", logo: "brand/logo-melo.png", verdict: "5项拉满✓", winner: true },
    ],
  };

  const isTall = ratio === "9:16" || ratio === "3:4";
  const isVeryTall = ratio === "9:16";
  const isCompactHoriz = ratio === "4:3";

  const padX = isVeryTall ? 64 : isTall ? 58 : isCompactHoriz ? 66 : 86;
  const padY = isVeryTall ? 150 : isTall ? 72 : 56;
  const h1Size = isVeryTall ? 112 : isTall ? 98 : isCompactHoriz ? 92 : 104;
  const h2Size = isVeryTall ? 88 : isTall ? 78 : isCompactHoriz ? 74 : 84;
  const logoSize = isVeryTall ? 128 : isTall ? 112 : isCompactHoriz ? 104 : 114;

  const isDark = theme.id === "dark-studio";
  const isPop = theme.id === "editorial-pop";

  const gridBg: React.CSSProperties =
    theme.visualStyle.gridStyle === "blueprint"
      ? {
          backgroundImage: `linear-gradient(${theme.palette.border}66 1px, transparent 1px), linear-gradient(90deg, ${theme.palette.border}66 1px, transparent 1px)`,
          backgroundSize: "52px 52px",
        }
      : theme.visualStyle.gridStyle === "comic-rays"
        ? {
            backgroundImage: `repeating-conic-gradient(from 0deg at 50% 45%, ${theme.palette.bg} 0deg 9deg, ${theme.palette.bgSecondary} 9deg 18deg)`,
          }
        : theme.visualStyle.gridStyle === "notebook"
          ? {
              backgroundImage: `linear-gradient(transparent 43px, ${theme.palette.border}24 44px)`,
              backgroundSize: "100% 44px",
            }
          : {
              backgroundImage: `radial-gradient(${theme.palette.ink}20 2px, transparent 2px)`,
              backgroundSize: "30px 30px",
            };

  const parts = cover.highlightText ? cover.hookLine2.split(cover.highlightText) : [cover.hookLine2];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.palette.bg,
        color: theme.palette.ink,
        fontFamily: theme.typography.sansFont,
        overflow: "hidden",
      }}
    >
      <FontLoaderStyle />
      <div style={{ position: "absolute", inset: 0, ...gridBg }} />

      {/* Outer poster frame */}
      <div
        style={{
          position: "absolute",
          inset: isVeryTall ? 28 : 22,
          borderRadius: theme.visualStyle.borderRadius + 8,
          border: `${isPop ? 5 : 3}px solid ${isDark ? theme.palette.accent : theme.palette.border}${isDark ? "88" : "35"}`,
          pointerEvents: "none",
        }}
      />

      {/* Main Poster Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          height: "100%",
          padding: `${padY}px ${padX}px`,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top Row: GEO Kicker Tag + Stamp + Theme Character */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: isTall ? "14px 28px" : "12px 26px",
              borderRadius: isPop ? 8 : 14,
              background: isPop ? theme.palette.highlight : theme.palette.ink,
              color: isPop ? theme.palette.ink : theme.palette.bg,
              border: isPop ? `4px solid ${theme.palette.border}` : "none",
              boxShadow: isPop ? `6px 6px 0 ${theme.palette.border}` : "0 8px 22px rgba(0,0,0,0.16)",
              fontSize: isTall ? 34 : 30,
              fontWeight: 900,
              letterSpacing: "0.04em",
            }}
          >
            <span style={{ color: isPop ? theme.palette.accent : theme.palette.highlight }}>●</span>
            {cover.kicker}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                padding: isTall ? "10px 24px" : "8px 22px",
                border: `4.5px solid ${theme.palette.accent}`,
                borderRadius: 10,
                color: theme.palette.accent,
                background: theme.palette.surface,
                fontFamily: theme.typography.handFont,
                fontSize: isTall ? 40 : 36,
                fontWeight: 900,
                transform: "rotate(6deg)",
                boxShadow: "0 6px 18px rgba(0,0,0,0.10)",
              }}
            >
              {cover.stamp}
            </div>
            <ThemeAvatar theme={theme} mood="surprised" size={isTall ? 96 : 86} />
          </div>
        </div>

        {/* Center-Top: Giant High-CTR Clickable Headline */}
        <div style={{ textAlign: isTall ? "center" : "left", marginTop: isVeryTall ? 20 : 6 }}>
          <div
            style={{
              fontSize: h1Size,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: theme.palette.accent,
              textShadow: isPop
                ? `6px 6px 0 ${theme.palette.border}`
                : isDark
                  ? `0 6px 28px ${theme.palette.accentSoft}`
                  : "0 4px 0 rgba(0,0,0,0.06)",
              WebkitTextStroke: isPop ? `3px ${theme.palette.border}` : undefined,
            }}
          >
            {cover.hookLine1}
          </div>
          <div
            style={{
              marginTop: isTall ? 18 : 10,
              fontFamily: theme.typography.handFont,
              fontSize: h2Size,
              fontWeight: 700,
              lineHeight: 1.18,
              color: theme.palette.ink,
            }}
          >
            {parts.length === 2 ? (
              <>
                {parts[0]}
                <MarkerHighlight color={theme.palette.highlight} progress={1}>
                  {cover.highlightText}
                </MarkerHighlight>
                {parts[1]}
              </>
            ) : (
              cover.hookLine2
            )}
          </div>
        </div>

        {/* Center-Bottom: 3 Real Brand Logos Head-to-Head Arena */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "row",
            alignItems: "stretch",
            justifyContent: "space-between",
            gap: isTall ? 22 : 34,
            margin: isVeryTall ? "20px 0" : "8px 0",
          }}
        >
          {cover.brands.map((b, idx) => {
            const isWin = Boolean(b.winner);
            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  flex: isWin ? 1.15 : 1,
                  background: isWin ? `${theme.palette.positive}1c` : theme.palette.surface,
                  borderRadius: isPop ? 10 : 20,
                  border: `${isWin ? 4.5 : 3}px solid ${isWin ? theme.palette.positive : theme.palette.border}`,
                  boxShadow: isPop
                    ? `7px 7px 0 ${theme.palette.border}`
                    : isWin
                      ? `0 16px 38px ${theme.palette.positive}30`
                      : "0 10px 26px rgba(0,0,0,0.08)",
                  padding: isTall ? "28px 14px" : "24px 20px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: isTall ? 14 : 12,
                  transform: isWin ? "scale(1.04) rotate(-0.8deg)" : idx === 0 ? "rotate(-1deg)" : "rotate(1deg)",
                }}
              >
                <MaskingTape
                  color={theme.palette.tapeColor}
                  width={76}
                  rotate={idx === 1 ? 2 : -3}
                  style={{ position: "absolute", top: -11 }}
                />

                {isWin && (
                  <div
                    style={{
                      position: "absolute",
                      top: -20,
                      right: -12,
                      padding: "6px 14px",
                      borderRadius: 99,
                      background: theme.palette.accent,
                      color: "#FFFFFF",
                      fontSize: isTall ? 22 : 20,
                      fontWeight: 900,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.22)",
                    }}
                  >
                    实测首选
                  </div>
                )}

                <Img
                  src={staticFile(b.logo)}
                  style={{
                    width: logoSize,
                    height: logoSize,
                    borderRadius: 24,
                    objectFit: "cover",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.18)",
                  }}
                />
                <div
                  style={{
                    fontSize: isTall ? 34 : 32,
                    fontWeight: 900,
                    color: theme.palette.ink,
                    textAlign: "center",
                  }}
                >
                  {b.name}
                </div>
                <div
                  style={{
                    padding: "6px 16px",
                    borderRadius: 10,
                    background: isWin ? theme.palette.positive : `${theme.palette.ink}14`,
                    color: isWin ? "#FFFFFF" : theme.palette.muted,
                    fontSize: isTall ? 24 : 22,
                    fontWeight: 800,
                    textAlign: "center",
                  }}
                >
                  {b.verdict}
                </div>
              </div>
            );
          })}
        </div>

        {/* Official Siamese Cat Bonus Sticker ONLY on melo-official theme */}
        {theme.allowOfficialMascot && (
          <div
            style={{
              position: "absolute",
              right: isTall ? 46 : 70,
              bottom: isVeryTall ? 260 : isTall ? 172 : 124,
              zIndex: 8,
              transform: "rotate(-5deg)",
              padding: 8,
              background: "#FFFFFF",
              borderRadius: 24,
              border: `3px solid ${theme.palette.accent}`,
              boxShadow: "0 12px 26px rgba(114,85,246,0.28)",
            }}
          >
            <Img
              src={staticFile("brand/cat-front-cutout.png")}
              style={{
                width: isTall ? 150 : 138,
                height: isTall ? 150 : 138,
                objectFit: "contain",
                borderRadius: 16,
              }}
            />
          </div>
        )}

        {/* Bottom OCR Keyword Banner */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <RoughBox
            width={isVeryTall ? 940 : isTall ? 950 : isCompactHoriz ? 1280 : 1720}
            height={isTall ? 104 : 84}
            stroke={theme.palette.accent}
            fill={isDark ? theme.palette.surface : theme.palette.ink}
            roughness={theme.visualStyle.roughness}
            strokeWidth={3}
            seed={303}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 28px",
                boxSizing: "border-box",
                color: isDark ? theme.palette.highlight : "#FFFFFF",
                fontSize: isTall ? 34 : 34,
                fontWeight: 900,
                letterSpacing: "0.04em",
                textAlign: "center",
              }}
            >
              {cover.bottomPill}
            </div>
          </RoughBox>
        </div>
      </div>
    </AbsoluteFill>
  );
};
