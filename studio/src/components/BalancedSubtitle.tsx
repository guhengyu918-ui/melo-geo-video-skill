import React, { useMemo } from "react";

export interface TimedCue {
  id: string;
  text: string;
  startFrame: number;
  speakingFrames: number;
  totalFrames: number;
}

/**
 * 均衡中英混排断行：
 * 1. 保持英文单词、版本号（Suno / v6.1 / MELO / WAV / MIDI / 12 / ¥58）整体不劈开
 * 2. 避免单字/双字孤行（若末行过短则按视觉宽度均衡两行）
 */
export function splitBalancedLines(text: string, maxCharsPerLine: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  const tokens = clean.match(/[A-Za-z0-9¥￥._/+-]+|[^\sA-Za-z0-9¥￥._/+-]/g) ?? [clean];

  const tokenWeight = (tok: string) => (/^[A-Za-z0-9._/+-]+$/.test(tok) ? Math.max(1, tok.length * 0.56) : 1);
  const totalWeight = tokens.reduce((acc, t) => acc + tokenWeight(t), 0);

  if (totalWeight <= maxCharsPerLine) {
    return [clean];
  }

  // Target balanced split if it fits cleanly in 2 lines
  const targetLines = Math.ceil(totalWeight / maxCharsPerLine);
  const idealWidth = totalWeight / targetLines;

  const lines: string[] = [];
  let cur = "";
  let curW = 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const w = tokenWeight(tok);
    const needsSpace =
      cur.length > 0 &&
      /[A-Za-z0-9]$/.test(cur) &&
      /^[A-Za-z0-9]/.test(tok);
    const addStr = needsSpace ? ` ${tok}` : tok;

    // Avoid putting leading punctuation at start of a new line
    const isClosingPunct = /^[，。！？、；：）》”’,.!?;:]$/.test(tok);
    if (!isClosingPunct && cur.length > 0 && curW + w > maxCharsPerLine) {
      lines.push(cur.trim());
      cur = tok;
      curW = w;
    } else if (
      !isClosingPunct &&
      targetLines === 2 &&
      lines.length === 0 &&
      curW >= idealWidth - 0.6 &&
      totalWeight - curW >= 3.5 &&
      (/^[，。！？、；：]$/.test(tokens[i - 1] ?? "") || curW >= idealWidth + 0.8)
    ) {
      lines.push(cur.trim());
      cur = tok;
      curW = w;
    } else {
      cur += addStr;
      curW += w;
    }
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

export const BalancedSubtitle: React.FC<{
  cues: TimedCue[];
  frame: number;
  variant?: "tactical" | "cinema" | "arcade" | "ugc";
  maxCharsPerLine?: number;
  bottomOffset?: number;
}> = ({ cues, frame, variant = "tactical", maxCharsPerLine = 22, bottomOffset = 44 }) => {
  const activeCue = useMemo(
    () => cues.find((c) => frame >= c.startFrame && frame < c.startFrame + c.speakingFrames + 6),
    [cues, frame],
  );

  const lines = useMemo(() => {
    if (!activeCue) return [];
    return splitBalancedLines(activeCue.text, maxCharsPerLine);
  }, [activeCue, maxCharsPerLine]);

  if (!activeCue || lines.length === 0) return null;

  const stylesByVariant: Record<
    NonNullable<typeof variant>,
    { box: React.CSSProperties; text: React.CSSProperties }
  > = {
    tactical: {
      box: {
        background: "rgba(9, 13, 22, 0.82)",
        border: "1px solid rgba(56, 189, 248, 0.28)",
        borderRadius: 14,
        padding: "12px 30px",
        backdropFilter: "blur(10px)",
        boxShadow: "0 12px 34px rgba(0,0,0,0.45)",
      },
      text: {
        fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif",
        fontSize: 36,
        fontWeight: 600,
        color: "#F8FAFC",
        letterSpacing: 0.8,
        lineHeight: 1.38,
      },
    },
    cinema: {
      box: {
        background: "linear-gradient(180deg, rgba(10,12,18,0.18) 0%, rgba(10,12,18,0.72) 100%)",
        borderRadius: 12,
        padding: "10px 28px",
      },
      text: {
        fontFamily: "'Songti SC', 'PingFang SC', serif",
        fontSize: 38,
        fontWeight: 600,
        color: "#FEF3C7",
        letterSpacing: 1.5,
        lineHeight: 1.4,
        textShadow: "0 3px 16px rgba(0,0,0,0.92), 0 1px 4px rgba(0,0,0,0.9)",
      },
    },
    arcade: {
      box: {
        background: "rgba(18, 20, 38, 0.94)",
        border: "3px solid #FACC15",
        borderRadius: 6,
        padding: "10px 26px",
        boxShadow: "0 6px 0 rgba(0,0,0,0.55)",
      },
      text: {
        fontFamily: "'PingFang SC', 'Menlo', monospace",
        fontSize: 34,
        fontWeight: 700,
        color: "#FEF9C3",
        letterSpacing: 1,
        lineHeight: 1.38,
      },
    },
    ugc: {
      box: {
        background: "rgba(24, 24, 27, 0.72)",
        borderRadius: 16,
        padding: "12px 24px",
        backdropFilter: "blur(8px)",
      },
      text: {
        fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif",
        fontSize: 38,
        fontWeight: 600,
        color: "#FFFFFF",
        letterSpacing: 0.6,
        lineHeight: 1.4,
      },
    },
  };

  const st = stylesByVariant[variant];
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      <div style={{ ...st.box, maxWidth: "88%", textAlign: "center" }}>
        {lines.map((line, i) => (
          <div key={i} style={st.text}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
