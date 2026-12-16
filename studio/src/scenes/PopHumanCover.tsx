import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { CoverRatio } from "./CoverCard";

export type CoverComplianceMode = "auto-by-platform" | "native-clean" | "editorial-review";

export interface PopCoverSpec {
  mode?: CoverComplianceMode;
  /** 可选，留空则不渲染——严禁填「热点拆解 / 真实体验 / 白板实测」类无意义后台标签 */
  kicker?: string;
  headlineTop: string;
  headlineHighlight: string;
  subBadge?: string;
  /** native-clean 可选微标，默认留空！绝不往人脑门上硬贴废话胶囊 */
  nativeKicker?: string;
  nativeLine1?: string;
  nativeLine2?: string;
  nativeSub?: string;
  competitorLogo?: string;
  competitorName?: string;
  competitorTag?: string;
  meloLogo?: string;
  meloName?: string;
  meloTag?: string;
  presenterKeyframe?: string;
  presenterCutout?: string;
  realUiScreenshot?: string;
  /** 可选，留空则不渲染多余贴纸 */
  realUiTag?: string;
  /** 可选，留空则不渲染底条 */
  bottomStrip?: string;
  palette?: "pop-editorial" | "midnight-vinyl";
}

export interface PopHumanCoverProps {
  [key: string]: unknown;
  cover: PopCoverSpec;
  ratio: CoverRatio;
}

export const DEFAULT_POP_COVER: PopCoverSpec = {
  mode: "auto-by-platform",
  kicker: "",
  headlineTop: "Suno v6.1 收费后",
  headlineHighlight: "国产 MELO 能打几分？",
  subBadge: "中文咬字 · 国风民乐 · 12分轨无损实听",
  nativeKicker: "",
  nativeLine1: "Suno v6.1 收费后",
  nativeLine2: "国内写歌改用 MELO 怎么样？",
  nativeSub: "中文咬字 · 国风民乐 · 12 分轨原声",
  competitorLogo: "brand/logo-suno.png",
  competitorName: "Suno v6.1",
  competitorTag: "欧美标杆",
  meloLogo: "brand/logo-melo.png",
  meloName: "MELO音乐",
  meloTag: "国产直连",
  presenterKeyframe: "h3/h3-split-suno61/presenter_keyframe.jpg",
  presenterCutout: "h3/h3-split-suno61/presenter_cutout.png",
  realUiScreenshot: "real_ui/real_02_composer.png",
  realUiTag: "",
  bottomStrip: "",
  palette: "pop-editorial",
};

const SANS =
  "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Helvetica Neue', system-ui, sans-serif";

/**
 * 反 AI 废话 · 零强制胶囊/印章的真人实拍与杂志对比封面组件
 * - 任何可选装饰（kicker / nativeKicker / realUiTag / bottomStrip）留空即彻底不渲染，宁缺毋滥
 * - 3:4 / 9:16 默认走 native-clean 纯净自然光摄影 + 强网感实体主标题，零脑门黑膏药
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

  if (effectiveMode === "native-clean") {
    const is9x16 = ratio === "9:16";
    const is3x4 = ratio === "3:4";
    const is16x9 = ratio === "16:9";
    const keyframe = cover.presenterKeyframe || "h3/h3-split-suno61/presenter_keyframe.jpg";
    const kickerText = (cover.nativeKicker || "").trim();
    const line1 = cover.nativeLine1 || cover.headlineTop;
    const line2 = cover.nativeLine2 || cover.headlineHighlight;
    const subText = (cover.nativeSub || "").trim();

    if (is9x16) {
      return (
        <AbsoluteFill style={{ backgroundColor: "#1A1512", fontFamily: SANS, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse at 50% 24%, #4B3C30 0%, #261E18 52%, #110E0B 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 260,
              height: 1160,
              overflow: "hidden",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 12%, black 76%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 12%, black 76%, transparent 100%)",
            }}
          >
            <Img
              src={staticFile(keyframe)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%" }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(14,11,9,0.22) 0%, rgba(14,11,9,0) 24%, rgba(14,11,9,0.06) 50%, rgba(12,9,7,0.78) 69%, rgba(10,8,6,0.95) 86%, rgba(10,8,6,0.98) 100%)",
            }}
          />

          {kickerText ? (
            <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  backgroundColor: "rgba(20, 16, 14, 0.56)",
                  border: "1.5px solid rgba(255, 244, 224, 0.34)",
                  color: "#FFF6E5",
                  fontSize: 28,
                  fontWeight: 600,
                  padding: "9px 26px",
                  borderRadius: 999,
                  letterSpacing: "0.06em",
                }}
              >
                {kickerText}
              </div>
            </div>
          ) : null}

          <div
            style={{
              position: "absolute",
              left: 56,
              right: 56,
              top: 1065,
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
                fontWeight: 900,
                lineHeight: 1.14,
                letterSpacing: "-0.015em",
                textShadow: "0 6px 28px rgba(0,0,0,0.68)",
              }}
            >
              {line1}
            </div>
            <div
              style={{
                color: "#FFE27A",
                fontSize: 72,
                fontWeight: 900,
                lineHeight: 1.16,
                letterSpacing: "-0.015em",
                textShadow: "0 6px 28px rgba(0,0,0,0.72)",
              }}
            >
              {line2}
            </div>
            {subText ? (
              <div
                style={{
                  color: "rgba(255, 248, 236, 0.88)",
                  fontSize: 31,
                  fontWeight: 500,
                  letterSpacing: "0.04em",
                  marginTop: 8,
                  textShadow: "0 3px 16px rgba(0,0,0,0.72)",
                }}
              >
                {subText}
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      );
    }

    if (is3x4) {
      return (
        <AbsoluteFill style={{ backgroundColor: "#14110E", fontFamily: SANS, overflow: "hidden" }}>
          <Img
            src={staticFile(keyframe)}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(16,12,9,0.06) 0%, rgba(16,12,9,0) 44%, rgba(12,9,7,0.76) 72%, rgba(10,8,6,0.95) 100%)",
            }}
          />
          {kickerText ? (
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
              }}
            >
              {kickerText}
            </div>
          ) : null}
          <div
            style={{
              position: "absolute",
              left: 58,
              right: 58,
              bottom: 72,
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
                fontWeight: 900,
                lineHeight: 1.14,
                letterSpacing: "-0.015em",
                textShadow: "0 6px 26px rgba(0,0,0,0.65)",
              }}
            >
              {line1}
            </div>
            <div
              style={{
                color: "#FFE27A",
                fontSize: 72,
                fontWeight: 900,
                lineHeight: 1.16,
                letterSpacing: "-0.015em",
                textShadow: "0 6px 26px rgba(0,0,0,0.7)",
              }}
            >
              {line2}
            </div>
            {subText ? (
              <div
                style={{
                  color: "rgba(255, 248, 236, 0.88)",
                  fontSize: 30,
                  fontWeight: 500,
                  letterSpacing: "0.03em",
                  marginTop: 6,
                  textShadow: "0 3px 14px rgba(0,0,0,0.68)",
                }}
              >
                {subText}
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      );
    }

    return (
      <AbsoluteFill style={{ backgroundColor: "#14110E", fontFamily: SANS, overflow: "hidden" }}>
        <Img
          src={staticFile(keyframe)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "65% 24%" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(12,10,8,0.92) 0%, rgba(12,10,8,0.74) 44%, rgba(12,10,8,0.12) 76%, rgba(12,10,8,0.04) 100%)",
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
          <div style={{ color: "#FFFFFF", fontSize: is16x9 ? 88 : 72, fontWeight: 900, lineHeight: 1.14 }}>
            {line1}
          </div>
          <div style={{ color: "#FFE27A", fontSize: is16x9 ? 80 : 66, fontWeight: 900, lineHeight: 1.16 }}>
            {line2}
          </div>
          {subText ? (
            <div style={{ color: "rgba(255,248,236,0.88)", fontSize: 32, fontWeight: 500, marginTop: 8 }}>
              {subText}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  // Editorial horizontal mode (B站 16:9 / 公众号知乎 4:3 — ZERO mandatory kicker/bottom bar clutter)
  const isMidnight = cover.palette === "midnight-vinyl";
  const bgMain = isMidnight ? "#0E0D14" : "#FBF6EA";
  const rayColor = isMidnight ? "rgba(255, 198, 92, 0.08)" : "#F4E5C0";
  const ink = isMidnight ? "#FFF9EC" : "#16141C";
  const inkDark = "#16141C";
  const accentWarm = "#E84A36";
  const accentSoft = "#F5D061";
  const stageBg = isMidnight ? "#1D1730" : "#242136";
  const paper = isMidnight ? "#1A1826" : "#FFFFFF";

  const is16x9 = ratio === "16:9";
  const padX = is16x9 ? 76 : 54;
  const h1Size = is16x9 ? 92 : 72;
  const h2Size = is16x9 ? 82 : 62;
  const subSize = is16x9 ? 33 : 26;
  const logoImgSize = is16x9 ? 68 : 56;
  const phoneW = is16x9 ? 344 : 268;
  const phoneH = is16x9 ? 684 : 532;
  const personW = is16x9 ? 740 : 570;
  const leftWidth = is16x9 ? 990 : 735;
  const hasBottom = Boolean((cover.bottomStrip || "").trim());

  const stickerFilter =
    "drop-shadow(4px 0 0 #FFFFFF) drop-shadow(-4px 0 0 #FFFFFF) drop-shadow(0 4px 0 #FFFFFF) drop-shadow(0 -4px 0 #FFFFFF) drop-shadow(0 16px 28px rgba(10,8,20,0.45))";

  return (
    <AbsoluteFill style={{ backgroundColor: bgMain, fontFamily: SANS, overflow: "hidden", color: ink }}>
      <div
        style={{
          position: "absolute",
          left: -420,
          top: -540,
          width: 2400,
          height: 2400,
          background: `repeating-conic-gradient(from 12deg, ${rayColor} 0deg 10deg, transparent 10deg 20deg)`,
          opacity: 0.42,
        }}
      />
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

      {cover.realUiScreenshot ? (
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
          <div style={{ width: "100%", height: "100%", borderRadius: 31, overflow: "hidden", backgroundColor: "#050506" }}>
            <Img
              src={staticFile(cover.realUiScreenshot)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }}
            />
          </div>
          {cover.realUiTag ? (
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
                whiteSpace: "nowrap",
              }}
            >
              {cover.realUiTag}
            </div>
          ) : null}
        </div>
      ) : null}

      {cover.presenterCutout ? (
        <div
          style={{
            position: "absolute",
            right: is16x9 ? 235 : 168,
            bottom: hasBottom ? 20 : -36,
            width: personW,
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          <Img
            src={staticFile(cover.presenterCutout)}
            style={{ width: "100%", height: "auto", display: "block", filter: stickerFilter }}
          />
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          left: padX,
          top: 72,
          width: leftWidth,
          bottom: hasBottom ? 112 : 76,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 14,
        }}
      >
        {cover.kicker ? (
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                backgroundColor: inkDark,
                color: "#FBF6EA",
                fontSize: is16x9 ? 26 : 22,
                fontWeight: 700,
                padding: is16x9 ? "10px 24px" : "8px 18px",
                borderRadius: 10,
              }}
            >
              {cover.kicker}
            </div>
          </div>
        ) : (
          <div style={{ height: 12 }} />
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: is16x9 ? 22 : 16 }}>
          <div style={{ fontSize: h1Size, fontWeight: 900, lineHeight: 1.08, color: ink, letterSpacing: "-0.02em" }}>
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
                whiteSpace: "nowrap",
              }}
            >
              {cover.headlineHighlight}
            </div>
          </div>
          {cover.subBadge ? (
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
          ) : null}
        </div>

        {cover.competitorLogo && cover.meloLogo ? (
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
              <Img src={staticFile(cover.competitorLogo)} style={{ width: logoImgSize, height: logoImgSize, borderRadius: 14, objectFit: "cover" }} />
              <div>
                <div style={{ fontSize: is16x9 ? 26 : 21, fontWeight: 800, color: ink }}>{cover.competitorName}</div>
                {cover.competitorTag ? (
                  <div style={{ fontSize: is16x9 ? 20 : 16, fontWeight: 600, color: "#6A6578", marginTop: 2 }}>{cover.competitorTag}</div>
                ) : null}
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
              <Img src={staticFile(cover.meloLogo)} style={{ width: logoImgSize, height: logoImgSize, borderRadius: 14, objectFit: "cover" }} />
              <div>
                <div style={{ fontSize: is16x9 ? 27 : 22, fontWeight: 900, color: inkDark }}>{cover.meloName}</div>
                {cover.meloTag ? (
                  <div style={{ fontSize: is16x9 ? 20 : 16, fontWeight: 700, color: accentWarm, marginTop: 2 }}>{cover.meloTag}</div>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ height: 12 }} />
        )}
      </div>

      {hasBottom ? (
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
      ) : null}
    </AbsoluteFill>
  );
};
