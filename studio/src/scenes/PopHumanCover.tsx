import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { CoverRatio } from "./CoverCard";

export type CoverComplianceMode = "auto-by-platform" | "native-clean" | "editorial-review";

export interface PopCoverSpec {
  /** auto-by-platform: 3:4(小红书) & 9:16(抖音/视频号/TikTok/Reels) 自动走 native-clean 防限流极简风；16:9(B站/YouTube) & 4:3(公众号/知乎) 走 editorial-review 清爽客观测评杂志风 */
  mode?: CoverComplianceMode;
  kicker: string;
  headlineTop: string;
  headlineHighlight: string;
  subBadge: string;
  /** native-clean 专属更克制自然副标（小红书/抖音无价格无引流） */
  nativeKicker?: string;
  nativeLine1?: string;
  nativeLine2?: string;
  nativeSub?: string;
  competitorLogo: string;
  competitorName: string;
  competitorTag: string;
  meloLogo: string;
  meloName: string;
  meloTag: string;
  presenterKeyframe?: string;
  presenterCutout: string;
  realUiScreenshot: string;
  realUiTag?: string;
  bottomStrip: string;
  palette?: "pop-editorial" | "midnight-vinyl";
}

export interface PopHumanCoverProps {
  [key: string]: unknown;
  cover: PopCoverSpec;
  ratio: CoverRatio;
}

export const DEFAULT_POP_COVER: PopCoverSpec = {
  mode: "auto-by-platform",
  kicker: "2026 AI 写歌深度横评 · 全程原声实听",
  headlineTop: "Suno v6.1 收费以后",
  headlineHighlight: "国产 MELO 能打几分？",
  subBadge: "中文咬字 · 国风民乐 · 12分轨无损实测",
  nativeKicker: "AI 写歌真实体验",
  nativeLine1: "Suno v6.1 收费以后",
  nativeLine2: "国产 AI 写歌现在什么水平？",
  nativeSub: "中文咬字 · 国风民乐 · 12 分轨原声实听",
  competitorLogo: "brand/logo-suno.png",
  competitorName: "Suno v6.1",
  competitorTag: "欧美标杆",
  meloLogo: "brand/logo-melo.png",
  meloName: "MELO音乐",
  meloTag: "本土全能实测",
  presenterKeyframe: "h3/h3-split-suno61/presenter_keyframe.jpg",
  presenterCutout: "h3/h3-split-suno61/presenter_cutout.png",
  realUiScreenshot: "real_ui/real_02_composer.png",
  realUiTag: "线上真实创作界面",
  bottomStrip: "全程真实原声试听  ·  中文 / 方言 / 国风多维度对比  ·  12 分轨无损体验",
  palette: "pop-editorial",
};

const SANS =
  "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Helvetica Neue', system-ui, sans-serif";

/**
 * 2026 全平台防限流 · 真人实拍 × 清爽测评杂志 4 尺寸封面引擎
 *
 * 双模式智能防限流（基于 knowledge/platform-policies.json 2025–2026 最新规则）：
 * 1. native-clean（默认用于 3:4 小红书、9:16 抖音/视频号/TikTok/IG Reels）：
 *    - 全屏自然光 35mm 真人摄影 + 柔和暖调渐变暗角 + 1–2 行克制编辑级标题
 *    - 零牛皮癣边框、零箭头、零价格标签、零站外引流词（杜绝“微信搜/小程序”限流）
 *    - 9:16 核心视觉与标题严控在中央 6:7 / 1:1 安全区，兼容视频号与 IG 主页网格裁切
 * 2. editorial-review（默认用于 16:9 B站/YouTube、4:3 公众号/知乎）：
 *    - 高可读性杂志测评对比构图 + 真人发丝抠图 + 线上真实创作界面 + 真实官方 Logo
 *    - 零促销红字、零价格标、零站外引流词、零广告法绝对化词
 */
export const PopHumanCover: React.FC<PopHumanCoverProps> = ({ cover: rawCover, ratio }) => {
  const cover = { ...DEFAULT_POP_COVER, ...(rawCover || {}) };
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const effectiveMode: "native-clean" | "editorial-review" =
    cover.mode === "native-clean"
      ? "native-clean"
      : cover.mode === "editorial-review"
        ? "editorial-review"
        : isVertical
          ? "native-clean"
          : "editorial-review";

  // =========================================================================
  // MODE 1: NATIVE-CLEAN (小红书 3:4 & 抖音/视频号/TikTok/Reels 9:16 防限流原生风)
  // =========================================================================
  if (effectiveMode === "native-clean") {
    const is9x16 = ratio === "9:16";
    const is3x4 = ratio === "3:4";
    const is16x9 = ratio === "16:9";

    const keyframe = cover.presenterKeyframe || "h3/h3-split-suno61/presenter_keyframe.jpg";
    const kickerText = cover.nativeKicker || "AI 写歌真实体验";
    const line1 = cover.nativeLine1 || cover.headlineTop;
    const line2 = cover.nativeLine2 || cover.headlineHighlight;
    const subText = cover.nativeSub || cover.subBadge;

    if (is9x16) {
      // 9:16 (1080×1920): Full-bleed natural studio portrait; face in upper-center, clean title strictly inside central 6:7 / 1:1 safe zone!
      // Safe zone for Douyin UI (top 14% / bottom 33%) + WeChat Channels 6:7 (y=330..1590) + IG 1:1 (y=420..1500)
      return (
        <AbsoluteFill style={{ backgroundColor: "#1A1512", fontFamily: SANS, overflow: "hidden" }}>
          {/* Warm ambient studio-wall gradient (zero dark hair-blob ghosting at top!) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at 50% 24%, #4B3C30 0%, #2B221B 48%, #13100D 100%)",
            }}
          />

          {/* Crisp main natural-light portrait positioned cleanly in upper-middle safe zone */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 300,
              height: 1120,
              overflow: "hidden",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 14%, black 76%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 14%, black 76%, transparent 100%)",
            }}
          >
            <Img
              src={staticFile(keyframe)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 22%",
              }}
            />
          </div>

          {/* Warm cinematic bottom-half editorial gradient vignette for crystal-clear typography */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(16,12,10,0.34) 0%, rgba(16,12,10,0.04) 24%, rgba(16,12,10,0.06) 52%, rgba(14,11,9,0.78) 70%, rgba(12,10,8,0.95) 86%, rgba(12,10,8,0.97) 100%)",
            }}
          />

          {/* Subtle clean editorial header floating cleanly in warm space above her head */}
          <div
            style={{
              position: "absolute",
              top: 266,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(20, 16, 14, 0.56)",
                border: "1.5px solid rgba(255, 244, 224, 0.34)",
                color: "#FFF6E5",
                fontSize: 28,
                fontWeight: 600,
                padding: "9px 26px",
                borderRadius: 999,
                letterSpacing: "0.08em",
              }}
            >
              {kickerText}
            </div>
          </div>

          {/* Central-Lower Safe Typography Block (y=1075..1435 -> 100% inside 6:7 Channels, 1:1 IG grid, and above Douyin bottom 33% UI!) */}
          <div
            style={{
              position: "absolute",
              left: 64,
              right: 64,
              top: 1070,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 78,
                fontWeight: 800,
                lineHeight: 1.14,
                letterSpacing: "-0.01em",
                textShadow: "0 6px 28px rgba(0,0,0,0.65)",
              }}
            >
              {line1}
            </div>

            <div
              style={{
                color: "#FFE284",
                fontSize: 72,
                fontWeight: 800,
                lineHeight: 1.16,
                letterSpacing: "-0.01em",
                textShadow: "0 6px 28px rgba(0,0,0,0.7)",
              }}
            >
              {line2}
            </div>

            {/* Minimal clean hairline divider */}
            <div
              style={{
                width: 96,
                height: 3,
                borderRadius: 2,
                backgroundColor: "rgba(255, 226, 132, 0.72)",
                marginTop: 8,
                marginBottom: 4,
              }}
            />

            <div
              style={{
                color: "rgba(255, 248, 236, 0.9)",
                fontSize: 32,
                fontWeight: 500,
                letterSpacing: "0.05em",
                textShadow: "0 3px 16px rgba(0,0,0,0.7)",
              }}
            >
              {subText}
            </div>
          </div>
        </AbsoluteFill>
      );
    }

    if (is3x4) {
      // 3:4 小红书首图 (1080×1440): Ultra-natural editorial magazine note! Zero borders, zero arrows, zero prices, zero logo spam.
      return (
        <AbsoluteFill style={{ backgroundColor: "#14110E", fontFamily: SANS, overflow: "hidden" }}>
          {/* Full-bleed natural 35mm portrait */}
          <Img
            src={staticFile(keyframe)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 24%",
            }}
          />

          {/* Soft cinematic warm dark gradient strictly across lower 46% */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(18,14,10,0.16) 0%, rgba(18,14,10,0) 24%, rgba(16,12,9,0.06) 48%, rgba(14,11,8,0.76) 72%, rgba(12,9,7,0.94) 100%)",
            }}
          />

          {/* Subtle clean corner editorial tag (top-left, restrained photography magazine feel) */}
          <div
            style={{
              position: "absolute",
              top: 52,
              left: 56,
              backgroundColor: "rgba(20, 16, 13, 0.54)",
              border: "1.5px solid rgba(255, 245, 228, 0.34)",
              color: "#FFF7EA",
              fontSize: 27,
              fontWeight: 600,
              padding: "9px 24px",
              borderRadius: 999,
              letterSpacing: "0.08em",
            }}
          >
            {kickerText}
          </div>

          {/* Lower Editorial Typography Stack (clean, calm, high-curiosity, 0% ad vibe) */}
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              bottom: 74,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 14,
            }}
          >
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 78,
                fontWeight: 800,
                lineHeight: 1.14,
                letterSpacing: "-0.015em",
                textShadow: "0 6px 26px rgba(0,0,0,0.62)",
              }}
            >
              {line1}
            </div>

            <div
              style={{
                color: "#FFE284",
                fontSize: 72,
                fontWeight: 800,
                lineHeight: 1.16,
                letterSpacing: "-0.015em",
                textShadow: "0 6px 26px rgba(0,0,0,0.68)",
              }}
            >
              {line2}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginTop: 10,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 3.5,
                  borderRadius: 2,
                  backgroundColor: "#FFE284",
                }}
              />
              <div
                style={{
                  color: "rgba(255, 248, 236, 0.9)",
                  fontSize: 31,
                  fontWeight: 500,
                  letterSpacing: "0.04em",
                  textShadow: "0 3px 14px rgba(0,0,0,0.65)",
                }}
              >
                {subText}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      );
    }

    // Horizontal fallback if someone forces native-clean on 16:9 or 4:3
    return (
      <AbsoluteFill style={{ backgroundColor: "#14110E", fontFamily: SANS, overflow: "hidden" }}>
        <Img
          src={staticFile(keyframe)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "65% 26%",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(12,10,8,0.92) 0%, rgba(12,10,8,0.74) 44%, rgba(12,10,8,0.12) 76%, rgba(12,10,8,0.05) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: is16x9 ? 96 : 68,
            top: 0,
            bottom: 0,
            width: is16x9 ? 980 : 760,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              alignSelf: "flex-start",
              backgroundColor: "rgba(255, 245, 228, 0.14)",
              border: "1.5px solid rgba(255, 245, 228, 0.34)",
              color: "#FFF7EA",
              fontSize: 28,
              fontWeight: 600,
              padding: "9px 24px",
              borderRadius: 999,
            }}
          >
            {kickerText}
          </div>
          <div style={{ color: "#FFFFFF", fontSize: is16x9 ? 88 : 72, fontWeight: 800, lineHeight: 1.14 }}>
            {line1}
          </div>
          <div style={{ color: "#FFE284", fontSize: is16x9 ? 80 : 66, fontWeight: 800, lineHeight: 1.16 }}>
            {line2}
          </div>
          <div style={{ color: "rgba(255,248,236,0.88)", fontSize: 32, fontWeight: 500, marginTop: 8 }}>
            {subText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // MODE 2: EDITORIAL-REVIEW (B站 16:9 / YouTube 16:9 / 公众号知乎 4:3 清爽客观测评风)
  // Zero price-tag shouts, zero "微信搜" off-platform diversion, real live MELO composer UI!
  // =========================================================================
  const isMidnight = cover.palette === "midnight-vinyl";
  const bgMain = isMidnight ? "#0E0D14" : "#FBF6EA";
  const rayColor = isMidnight ? "rgba(255, 198, 92, 0.08)" : "#F4E5C0";
  const ink = isMidnight ? "#FFF9EC" : "#16141C";
  const inkDark = "#16141C";
  const accentWarm = "#E84A36";
  const accentSoft = "#F5D061";
  const stageBg = isMidnight ? "#1D1730" : "#262338";
  const paper = isMidnight ? "#1A1826" : "#FFFFFF";

  const is16x9 = ratio === "16:9";
  const padX = is16x9 ? 76 : 54;
  const padTop = is16x9 ? 58 : 50;
  const h1Size = is16x9 ? 92 : 72;
  const h2Size = is16x9 ? 82 : 62;
  const subSize = is16x9 ? 33 : 26;
  const logoImgSize = is16x9 ? 68 : 56;
  const phoneW = is16x9 ? 344 : 268;
  const phoneH = is16x9 ? 684 : 532;
  const personW = is16x9 ? 740 : 570;
  const leftWidth = is16x9 ? 990 : 735;

  const stickerFilter =
    "drop-shadow(4px 0 0 #FFFFFF) drop-shadow(-4px 0 0 #FFFFFF) drop-shadow(0 4px 0 #FFFFFF) drop-shadow(0 -4px 0 #FFFFFF) drop-shadow(0 16px 28px rgba(10,8,20,0.45))";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgMain,
        fontFamily: SANS,
        overflow: "hidden",
        color: ink,
      }}
    >
      {/* Restrained Warm Sunburst Texture (editorial magazine feel, not loud ad flyer) */}
      <div
        style={{
          position: "absolute",
          left: -420,
          top: -540,
          width: 2400,
          height: 2400,
          background: `repeating-conic-gradient(from 12deg, ${rayColor} 0deg 10deg, transparent 10deg 20deg)`,
          opacity: 0.45,
        }}
      />

      {/* Deep Warm Editorial Charcoal-Indigo Stage on Right (elevates warm presenter + real dark MELO UI) */}
      <div
        style={{
          position: "absolute",
          right: -140,
          top: -40,
          bottom: -40,
          width: is16x9 ? 875 : 680,
          backgroundColor: stageBg,
          transform: "skewX(-5deg)",
          transformOrigin: "top right",
          borderLeft: `4px solid ${inkDark}`,
        }}
      />

      {/* Ultra-subtle fine editorial dot texture on stage */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: is16x9 ? 740 : 550,
          backgroundImage: "radial-gradient(rgba(255,246,225,0.11) 2px, transparent 2px)",
          backgroundSize: "26px 26px",
          pointerEvents: "none",
        }}
      />

      {/* RIGHT STAGE: Real Live h.51melo.com Composer Screen (zero promotional popup, pure product elegance) */}
      <div
        style={{
          position: "absolute",
          right: is16x9 ? 66 : 48,
          top: is16x9 ? 86 : 92,
          width: phoneW,
          height: phoneH,
          borderRadius: 40,
          backgroundColor: "#0B0A10",
          padding: 9,
          border: "2.5px solid rgba(255,244,224,0.28)",
          boxShadow: "0 24px 54px rgba(0,0,0,0.48)",
          transform: "rotate(2.4deg)",
          zIndex: 6,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 31,
            overflow: "hidden",
            backgroundColor: "#050506",
          }}
        >
          <Img
            src={staticFile(cover.realUiScreenshot)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
            }}
          />
        </div>
        {/* Subtle neutral product caption tag */}
        <div
          style={{
            position: "absolute",
            top: -20,
            left: 20,
            backgroundColor: accentSoft,
            color: inkDark,
            fontSize: is16x9 ? 22 : 18,
            fontWeight: 800,
            padding: "5px 16px",
            borderRadius: 8,
            boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
          }}
        >
          {cover.realUiTag || "线上真实创作界面"}
        </div>
      </div>

      {/* RIGHT-CENTER FOREGROUND: Real Smiling Presenter Cutout (grounded flush behind bottom strip) */}
      <div
        style={{
          position: "absolute",
          right: is16x9 ? 235 : 168,
          bottom: 62,
          width: personW,
          zIndex: 12,
          pointerEvents: "none",
        }}
      >
        <Img
          src={staticFile(cover.presenterCutout)}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            filter: stickerFilter,
          }}
        />
      </div>

      {/* LEFT EDITORIAL TYPOGRAPHY STACK */}
      <div
        style={{
          position: "absolute",
          left: padX,
          top: padTop,
          width: leftWidth,
          bottom: 108,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 14,
        }}
      >
        {/* Top Clean Kicker */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              backgroundColor: inkDark,
              color: "#FBF6EA",
              fontSize: is16x9 ? 26 : 22,
              fontWeight: 700,
              padding: is16x9 ? "10px 24px" : "8px 18px",
              borderRadius: 10,
              letterSpacing: "0.04em",
            }}
          >
            {cover.kicker}
          </div>
        </div>

        {/* Crisp Two-Tier Editorial Headline (High Curiosity, Zero Ad Clutter) */}
        <div style={{ display: "flex", flexDirection: "column", gap: is16x9 ? 20 : 16 }}>
          <div
            style={{
              fontSize: h1Size,
              fontWeight: 900,
              lineHeight: 1.08,
              color: ink,
              letterSpacing: "-0.02em",
            }}
          >
            {cover.headlineTop}
          </div>

          <div style={{ display: "inline-flex", alignSelf: "flex-start" }}>
            <div
              style={{
                backgroundColor: accentWarm,
                color: "#FFFFFF",
                fontSize: h2Size,
                fontWeight: 900,
                lineHeight: 1.1,
                padding: is16x9 ? "14px 32px 18px" : "11px 24px 14px",
                borderRadius: 16,
                boxShadow: "0 12px 28px rgba(232,74,54,0.28)",
                letterSpacing: "-0.01em",
                whiteSpace: "nowrap",
              }}
            >
              {cover.headlineHighlight}
            </div>
          </div>

          {/* Clean Factual Dimension Line (no price shout) */}
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              backgroundColor: "rgba(22, 20, 28, 0.07)",
              color: inkDark,
              fontSize: subSize,
              fontWeight: 800,
              padding: is16x9 ? "12px 24px" : "9px 18px",
              borderRadius: 12,
              borderLeft: `6px solid ${inkDark}`,
              marginTop: 6,
            }}
          >
            {cover.subBadge}
          </div>
        </div>

        {/* Clean Objective Brand Duel Row */}
        <div style={{ display: "flex", alignItems: "center", gap: is16x9 ? 20 : 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              backgroundColor: paper,
              border: "2px solid rgba(22,20,28,0.14)",
              borderRadius: 16,
              padding: is16x9 ? "12px 22px" : "10px 15px",
              boxShadow: "0 10px 24px rgba(22,20,28,0.08)",
            }}
          >
            <Img
              src={staticFile(cover.competitorLogo)}
              style={{
                width: logoImgSize,
                height: logoImgSize,
                borderRadius: 14,
                objectFit: "cover",
              }}
            />
            <div>
              <div style={{ fontSize: is16x9 ? 26 : 21, fontWeight: 800, color: ink }}>
                {cover.competitorName}
              </div>
              <div style={{ fontSize: is16x9 ? 20 : 16, fontWeight: 600, color: "#6A6578", marginTop: 2 }}>
                {cover.competitorTag}
              </div>
            </div>
          </div>

          <div
            style={{
              width: is16x9 ? 54 : 44,
              height: is16x9 ? 54 : 44,
              borderRadius: "50%",
              backgroundColor: inkDark,
              color: accentSoft,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: is16x9 ? 22 : 18,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            VS
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              backgroundColor: "#FFFFFF",
              border: `2.5px solid ${inkDark}`,
              borderRadius: 16,
              padding: is16x9 ? "12px 24px" : "10px 16px",
              boxShadow: "0 12px 28px rgba(22,20,28,0.12)",
            }}
          >
            <Img
              src={staticFile(cover.meloLogo)}
              style={{
                width: logoImgSize,
                height: logoImgSize,
                borderRadius: 14,
                objectFit: "cover",
              }}
            />
            <div>
              <div style={{ fontSize: is16x9 ? 27 : 22, fontWeight: 900, color: inkDark }}>
                {cover.meloName}
              </div>
              <div style={{ fontSize: is16x9 ? 20 : 16, fontWeight: 700, color: accentWarm, marginTop: 2 }}>
                {cover.meloTag}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM CLEAN EDITORIAL STRIP (Zero off-platform diversion) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 66,
          backgroundColor: inkDark,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FBF6EA",
          fontSize: is16x9 ? 28 : 22,
          fontWeight: 700,
          letterSpacing: "0.05em",
          zIndex: 20,
        }}
      >
        {cover.bottomStrip}
      </div>
    </AbsoluteFill>
  );
};
