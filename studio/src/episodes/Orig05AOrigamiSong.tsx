import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ArchivalPaperGrade,
  CinemaBottomSubtitle,
  EditorialSerifTitle,
  ORIGAMI_PALETTE,
  ORIGAMI_SANS,
  ORIGAMI_SERIF,
  OrigamiBoat,
  OrigamiSongbird,
  ParticleSphereField,
  RetroScanlineOrb,
  SceneLayer,
  type CinemaCue,
} from "../components/OrigamiCinemaPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Orig05AEpisode {
  id: string;
  fps: number;
  totalFrames: number;
  cues: CinemaCue[];
}

export type Orig05AProps = { [key: string]: unknown; episode: Orig05AEpisode };

const P = ORIGAMI_PALETTE;

// Deterministic helper for procedural architectural buildings, stars, and blossoms
function pseudo(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** SHOT 1 (0..128): 午夜高架地铁 × 横纹巨型满月 × 朱砂折纸音符雀 */
const Shot01MidnightTrain: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame);
  const trainX = interpolate(local, [0, 140], [-720, 1180]);
  const birdX = interpolate(local, [0, 140], [220, 1480]);
  const birdY = 390 + Math.sin(local * 0.09) * 38 - interpolate(local, [0, 140], [40, 110]);
  const bgShift = interpolate(local, [0, 140], [0, -64]);
  const midShift = interpolate(local, [0, 140], [0, -110]);
  const moonY = interpolate(local, [0, 140], [450, 395]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #091924 0%, #122E3F 58%, #1C4454 100%)` }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Subtle nocturnal starfield */}
        {Array.from({ length: 48 }).map((_, i) => {
          const sx = pseudo(i + 1) * 1920;
          const sy = pseudo(i + 81) * 520;
          const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(local * 0.08 + i * 1.7));
          return <circle key={i} cx={sx} cy={sy} r={1.2 + (i % 3) * 0.7} fill={P.goldBright} opacity={tw} />;
        })}

        {/* Iconic huge retro scanline moon */}
        <RetroScanlineOrb cx={1290} cy={moonY} r={220} variant="moon" glowIntensity={0.44} idSuffix="s1moon" />

        {/* Distant flock of silhouettes gliding near moon */}
        {Array.from({ length: 16 }).map((_, i) => {
          const bx = 940 + (i * 58) + local * (0.9 + (i % 3) * 0.25) - 60;
          const by = 220 + Math.sin(i * 1.7) * 95 - local * 0.25;
          const wing = Math.sin(local * 0.28 + i) * 6;
          return (
            <path
              key={i}
              d={`M ${bx - 12} ${by - wing} Q ${bx - 4} ${by - 7} ${bx} ${by} Q ${bx + 4} ${by - 7} ${bx + 12} ${by - wing}`}
              fill="none"
              stroke="#E6CFA2"
              strokeWidth={1.8}
              opacity={0.55}
            />
          );
        })}

        {/* Far skyline silhouette */}
        <g transform={`translate(${bgShift}, 0)`}>
          {Array.from({ length: 28 }).map((_, i) => {
            const bw = 62 + Math.floor(pseudo(i * 3 + 5) * 64);
            const bh = 160 + Math.floor(pseudo(i * 7 + 9) * 320);
            const bx = i * 76 - 40;
            const by = 780 - bh;
            return <rect key={i} x={bx} y={by} width={bw} height={bh} fill="#0D2534" opacity={0.85} />;
          })}
        </g>

        {/* Mid-ground detailed skyline with warm apartment windows */}
        <g transform={`translate(${midShift}, 0)`}>
          {Array.from({ length: 22 }).map((_, i) => {
            const bw = 74 + Math.floor(pseudo(i * 11 + 2) * 72);
            const bh = 180 + Math.floor(pseudo(i * 13 + 4) * 390);
            const bx = i * 96 - 20;
            const by = 785 - bh;
            const cols = Math.max(2, Math.floor((bw - 18) / 18));
            const rows = Math.max(4, Math.floor((bh - 30) / 26));
            return (
              <g key={i}>
                <rect x={bx} y={by} width={bw} height={bh} fill="#091A25" stroke="#1E4658" strokeWidth={1.2} />
                {Array.from({ length: Math.min(rows, 10) }).map((__, r) =>
                  Array.from({ length: cols }).map((___, c) => {
                    const lit = pseudo(i * 100 + r * 17 + c * 3) > 0.58;
                    if (!lit) return null;
                    const warm = pseudo(i * 31 + r * 7 + c) > 0.35;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={bx + 10 + c * 18}
                        y={by + 16 + r * 24}
                        width={10}
                        height={13}
                        fill={warm ? P.goldBright : P.paleTeal}
                        opacity={warm ? 0.72 : 0.32}
                      />
                    );
                  }),
                )}
              </g>
            );
          })}
        </g>

        {/* Elevated viaduct bridge + geometric steel trusses */}
        <rect x={0} y={766} width={1920} height={14} fill={P.goldMuted} />
        <rect x={0} y={780} width={1920} height={300} fill="#07131C" />
        <line x1={0} y1={780} x2={1920} y2={780} stroke={P.gold} strokeWidth={2} opacity={0.65} />
        {Array.from({ length: 18 }).map((_, i) => {
          const px = i * 115;
          return (
            <g key={i} opacity={0.78}>
              <rect x={px} y={780} width={14} height={260} fill="#112A3A" />
              <line x1={px + 14} y1={785} x2={px + 115} y2={848} stroke="#234B5E" strokeWidth={2.5} />
              <line x1={px + 115} y1={785} x2={px + 14} y2={848} stroke="#234B5E" strokeWidth={2.5} />
            </g>
          );
        })}

        {/* Sleek geometric commuter train gliding across bridge */}
        <g transform={`translate(${trainX}, 684)`}>
          {/* Headlight beam cone */}
          <polygon points="1030,52 1380,10 1380,88" fill={P.goldBright} opacity={0.18} />
          {[0, 1, 2, 3].map((car) => {
            const cx = car * 258;
            const isLead = car === 3;
            return (
              <g key={car}>
                {isLead ? (
                  <path
                    d={`M ${cx} 12 L ${cx + 220} 12 Q ${cx + 252} 14 ${cx + 262} 66 L ${cx + 262} 80 L ${cx} 80 Z`}
                    fill="#DFD4BE"
                  />
                ) : (
                  <rect x={cx} y={12} width={246} height={68} rx={4} fill="#DFD4BE" />
                )}
                {/* Cinnabar accent racing stripe */}
                <rect x={cx} y={60} width={isLead ? 258 : 246} height={7} fill={P.cinnabar} />
                {/* Glowing warm passenger windows */}
                {[0, 1, 2, 3, 4].map((w) => (
                  <rect
                    key={w}
                    x={cx + 16 + w * 43}
                    y={23}
                    width={31}
                    height={28}
                    rx={4}
                    fill="#FBE2A8"
                    stroke="#244455"
                    strokeWidth={2}
                  />
                ))}
                {/* Bogie wheels */}
                <circle cx={cx + 42} cy={82} r={7} fill="#1B3A4B" />
                <circle cx={cx + 206} cy={82} r={7} fill="#1B3A4B" />
              </g>
            );
          })}
        </g>

        {/* Subtle editorial chapter mark top-left (fades naturally) */}
        <g opacity={interpolate(local, [12, 34, 108, 128], [0, 0.85, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <text
            x={138}
            y={236}
            fill={P.goldBright}
            fontFamily={ORIGAMI_SERIF}
            fontSize={52}
            letterSpacing="0.14em"
            fontWeight={600}
          >
            夜听 · 声与人
          </text>
          <line x1={138} y1={258} x2={342} y2={258} stroke={P.gold} strokeWidth={1.4} opacity={0.7} />
        </g>

        {/* Hero Vermilion Origami Songbird soaring across skyline */}
        <OrigamiSongbird
          x={birdX}
          y={birdY}
          scale={1.42}
          rotation={-7 + Math.sin(local * 0.08) * 4}
          flapPhase={local * 0.34}
          trail
        />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 2 (128..277): 工业流水线压片齿轮 × 朱砂钢笔描摹逐渐拉平的心电图 */
const Shot02FactoryECG: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 128);
  const progress = interpolate(local, [8, 134], [0.06, 0.96], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const gearAngle = local * 2.4;

  // Build ECG waveform path: lively emotional heartbeat on left -> flattens out completely on right!
  const pts: Array<[number, number]> = [];
  const startX = 140;
  const endX = 1780;
  const baseY = 720;
  const samples = 240;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = startX + t * (endX - startX);
    // Damping factor: rich pulses at t=0.14, 0.33, 0.52, then weak at 0.70, flat after 0.78
    const amp = Math.max(0, 1 - t * 1.24);
    const cycle = (t * 5.2) % 1;
    let yOff = 0;
    if (cycle > 0.28 && cycle < 0.36) {
      yOff = -Math.sin(((cycle - 0.28) / 0.08) * Math.PI) * 32 * amp;
    } else if (cycle >= 0.42 && cycle < 0.46) {
      yOff = 38 * amp;
    } else if (cycle >= 0.46 && cycle < 0.52) {
      yOff = -Math.sin(((cycle - 0.46) / 0.06) * Math.PI) * 195 * amp;
    } else if (cycle >= 0.52 && cycle < 0.57) {
      yOff = Math.sin(((cycle - 0.52) / 0.05) * Math.PI) * 76 * amp;
    } else if (cycle >= 0.64 && cycle < 0.76) {
      yOff = -Math.sin(((cycle - 0.64) / 0.12) * Math.PI) * 36 * amp;
    }
    pts.push([x, baseY + yOff]);
  }

  const cutIndex = Math.max(2, Math.floor(progress * samples));
  const drawnPts = pts.slice(0, cutIndex);
  const dPath = drawnPts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const tip = drawnPts[drawnPts.length - 1];

  const renderGear = (cx: number, cy: number, r: number, teeth: number, color: string, dir: number) => {
    const toothPath: string[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rad = i % 2 === 0 ? r + 14 : r - 2;
      toothPath.push(`${i === 0 ? "M" : "L"} ${(Math.cos(a) * rad).toFixed(1)} ${(Math.sin(a) * rad).toFixed(1)}`);
    }
    return (
      <g transform={`translate(${cx}, ${cy}) rotate(${gearAngle * dir})`}>
        <path d={`${toothPath.join(" ")} Z`} fill={color} opacity={0.85} />
        <circle cx={0} cy={0} r={r * 0.68} fill="#0D1E2A" />
        <circle cx={0} cy={0} r={r * 0.42} fill="none" stroke={color} strokeWidth={4} />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={0}
            x2={Math.cos((deg * Math.PI) / 180) * r * 0.68}
            y2={Math.sin((deg * Math.PI) / 180) * r * 0.68}
            stroke={color}
            strokeWidth={5}
          />
        ))}
        <circle cx={0} cy={0} r={14} fill={P.ivory} />
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1C28" }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Crisp blueprint grid */}
        {Array.from({ length: 26 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 76} y1={0} x2={i * 76} y2={1080} stroke="#1B394B" strokeWidth={1} opacity={0.55} />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 76} x2={1920} y2={i * 76} stroke="#1B394B" strokeWidth={1} opacity={0.55} />
        ))}

        {/* Top band: interlocking assembly gears pressing identical soulless discs */}
        <g opacity={0.92}>
          {renderGear(360, 240, 96, 14, P.mutedTeal, 1)}
          {renderGear(562, 240, 96, 14, P.gold, -1)}
          {renderGear(764, 240, 96, 14, P.mutedTeal, 1)}
          {renderGear(966, 240, 96, 14, P.slateTeal, -1)}
          {renderGear(1168, 240, 96, 14, P.gold, 1)}
          {renderGear(1370, 240, 96, 14, P.mutedTeal, -1)}
          {renderGear(1572, 240, 96, 14, P.slateTeal, 1)}
        </g>

        {/* Conveyor belt with identical cold gray vinyls rolling endlessly */}
        <line x1={120} y1={418} x2={1800} y2={418} stroke={P.goldMuted} strokeWidth={2.5} opacity={0.6} />
        {Array.from({ length: 10 }).map((_, i) => {
          const dx = ((i * 210 + local * 3.4) % 2100) - 120;
          return (
            <g key={i} transform={`translate(${dx}, 392)`}>
              <ellipse cx={0} cy={14} rx={58} ry={14} fill="#173344" stroke="#4D8090" strokeWidth={1.6} />
              <ellipse cx={0} cy={14} rx={16} ry={4} fill="#89A8B0" />
            </g>
          );
        })}

        {/* ECG horizontal reference ticks (01 .. 05) */}
        {[1, 2, 3, 4, 5].map((num, idx) => {
          const tx = 260 + idx * 330;
          return (
            <g key={num} opacity={0.62}>
              <line x1={tx} y1={720} x2={tx} y2={748} stroke={P.gold} strokeWidth={1.5} />
              <text x={tx - 12} y={782} fill={P.goldBright} fontFamily={ORIGAMI_SANS} fontSize={22} letterSpacing="0.08em">
                0{num}
              </text>
            </g>
          );
        })}

        {/* Faint baseline */}
        <line x1={140} y1={720} x2={1780} y2={720} stroke="#285164" strokeWidth={1.4} strokeDasharray="6 8" />

        {/* Glowing white ECG heartbeat line */}
        <path d={dPath} fill="none" stroke={P.ivory} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

        {/* Glowing ember point at pen tip */}
        <defs>
          <radialGradient id="penGlow">
            <stop offset="0%" stopColor={P.cinnabarLight} stopOpacity="0.95" />
            <stop offset="45%" stopColor={P.cinnabar} stopOpacity="0.4" />
            <stop offset="100%" stopColor={P.cinnabar} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={tip[0]} cy={tip[1]} r={42} fill="url(#penGlow)" />
        <circle cx={tip[0]} cy={tip[1]} r={6} fill="#FFF5E0" />

        {/* Tilted Vermilion Drafting Pencil following tip */}
        <g transform={`translate(${tip[0]}, ${tip[1]}) rotate(28)`}>
          <polygon points="0,0 -14,-46 14,-46" fill={P.parchment} />
          <polygon points="0,0 -4.5,-15 4.5,-15" fill={P.cinnabarLight} />
          <rect x={-14} y={-280} width={28} height={234} fill={P.cinnabar} />
          <rect x={-14} y={-280} width={9} height={234} fill={P.cinnabarLight} />
          <rect x={5} y={-280} width={9} height={234} fill={P.cinnabarDark} />
          <rect x={-14} y={-304} width={28} height={24} fill={P.gold} />
          <rect x={-14} y={-330} width={28} height={26} rx={4} fill="#E4C8B4" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 3 (277..419): 午夜木桌合上笔记本（屏幕里就是开场列车！）→ 算法推荐信息流风暴 */
const Shot03LaptopAndFeed: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 277);
  // 0..76: laptop folds shut on warm walnut desk; 68..142: crossfades into cold algorithm feed cascade
  const closeLid = interpolate(local, [18, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lidEase = closeLid * closeLid * (3 - 2 * closeLid);
  const screenScaleY = interpolate(lidEase, [0, 1], [1, 0.04]);
  const feedOp = interpolate(local, [66, 84], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const feedLabels = [
    "爆款神曲 #408",
    "猜你喜欢 · 热门副歌",
    "算法推荐 · 30秒抓耳",
    "AI 批量歌单 #912",
    "排行榜第 17 名",
    "相似旋律 · 自动循环",
    "情绪 BGM 模板 A",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A1B27" }}>
      {/* Part A: Wooden Desk & Closing Laptop */}
      <AbsoluteFill style={{ opacity: 1 - feedOp }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Warm bokeh city lights in midnight background */}
          {Array.from({ length: 34 }).map((_, i) => {
            const bx = pseudo(i * 19 + 3) * 1920;
            const by = pseudo(i * 23 + 7) * 580;
            const br = 12 + pseudo(i * 13) * 30;
            const pulse = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(local * 0.05 + i));
            return (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r={br}
                fill={i % 3 === 0 ? P.goldBright : i % 2 === 0 ? P.paleTeal : P.ochre}
                opacity={pulse}
              />
            );
          })}

          {/* Warm walnut wooden desk surface */}
          <polygon points="0,630 1920,630 1920,1080 0,1080" fill="#462B1F" />
          <polygon points="0,630 1920,630 1920,656 0,656" fill="#633F2E" />
          <line x1={0} y1={656} x2={1920} y2={656} stroke="#2B1810" strokeWidth={2} />

          {/* Small resting origami songbird perched quietly on left of desk */}
          <OrigamiSongbird x={380} y={678} scale={1.15} rotation={-4} flapPhase={0.3 + Math.sin(local * 0.04) * 0.15} />

          {/* Notebook & pen on right side of desk */}
          <polygon points="1480,680 1830,680 1900,900 1520,900" fill="#182F3E" stroke="#2D556B" strokeWidth={2} />
          <line x1={1540} y1={692} x2={1580} y2={888} stroke={P.gold} strokeWidth={2} opacity={0.4} />

          {/* Silver Aluminum Laptop Base */}
          <polygon points="560,720 1360,720 1445,860 475,860" fill="#C4C9CC" />
          <polygon points="475,860 1445,860 1445,882 475,882" fill="#8B9399" />
          {/* Keyboard recess & trackpad */}
          <polygon points="620,736 1300,736 1338,798 582,798" fill="#2A3640" opacity={0.85} />
          <polygon points="870,808 1050,808 1062,846 858,846" fill="#9FA7AD" />

          {/* Laptop Screen Lid folding down smoothly onto hinge y=720 */}
          <g transform={`translate(960, 720) scale(1, ${screenScaleY}) translate(-960, -720)`}>
            <rect x={560} y={240} width={800} height={480} rx={16} fill="#1E2B34" stroke="#B6BDC2" strokeWidth={10} />
            {/* Mini echo of Opening Skyline inside laptop screen! */}
            <g opacity={interpolate(lidEase, [0, 0.7], [1, 0.05], { extrapolateRight: "clamp" })}>
              <rect x={578} y={258} width={764} height={444} fill="#0F2634" />
              <circle cx={1120} cy={410} r={88} fill={P.goldBright} opacity={0.88} />
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => (
                <rect
                  key={b}
                  x={590 + b * 74}
                  y={430 + (b % 3) * 48}
                  width={56}
                  height={230 - (b % 3) * 48}
                  fill="#091924"
                />
              ))}
              <rect x={578} y={598} width={764} height={26} fill="#DFD4BE" />
              <rect x={578} y={616} width={764} height={5} fill={P.cinnabar} />
              <OrigamiSongbird x={910} y={420} scale={0.75} flapPhase={local * 0.2} />
            </g>
          </g>

          {/* Closed silver lid sheen after folded shut */}
          {lidEase > 0.85 && (
            <polygon
              points="560,720 1360,720 1445,860 475,860"
              fill="#BFC5C9"
              opacity={interpolate(lidEase, [0.85, 1], [0, 0.96])}
              stroke="#E6ECEF"
              strokeWidth={2}
            />
          )}
        </svg>
      </AbsoluteFill>

      {/* Part B: Dense Algorithm Recommendation Bubbles Swarming */}
      {feedOp > 0.01 && (
        <AbsoluteFill style={{ opacity: feedOp, background: "linear-gradient(180deg, #091722 0%, #102636 100%)" }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {Array.from({ length: 28 }).map((_, i) => {
              const row = Math.floor(i / 4);
              const col = i % 4;
              const speed = (row % 2 === 0 ? 1 : -1) * (1.8 + (row % 3) * 0.65);
              const bx = ((col * 510 + local * speed * 2.2 + row * 120) % 2200 + 2200) % 2200 - 220;
              const by = 92 + row * 136;
              const label = feedLabels[i % feedLabels.length];
              return (
                <g key={i} transform={`translate(${bx}, ${by})`} opacity={0.42 + (i % 3) * 0.14}>
                  <rect width={380} height={84} rx={10} fill="#143143" stroke="#2D5E73" strokeWidth={1.6} />
                  <circle cx={38} cy={42} r={14} fill="#2A586B" />
                  <polygon points="34,35 46,42 34,49" fill={P.paleTeal} />
                  <text x={68} y={39} fill="#A4C4CC" fontFamily={ORIGAMI_SANS} fontSize={20} fontWeight={500}>
                    {label}
                  </text>
                  <rect x={68} y={53} width={220} height={6} rx={3} fill="#234B5E" />
                </g>
              );
            })}

            {/* Center hushed empty golden frame: "not one written for you" */}
            <g transform="translate(960, 520)">
              <rect
                x={-280}
                y={-150}
                width={560}
                height={300}
                rx={12}
                fill="rgba(10, 24, 35, 0.92)"
                stroke={P.gold}
                strokeWidth={2}
              />
              <text
                x={0}
                y={-22}
                textAnchor="middle"
                fill={P.ivory}
                fontFamily={ORIGAMI_SERIF}
                fontSize={44}
                letterSpacing="0.1em"
              >
                每日推荐 · 999+
              </text>
              <line x1={-120} y1={16} x2={120} y2={16} stroke={P.cinnabar} strokeWidth={2} />
              <text
                x={0}
                y={68}
                textAnchor="middle"
                fill={P.goldBright}
                fontFamily={ORIGAMI_SANS}
                fontSize={24}
                letterSpacing="0.12em"
                opacity={0.85}
              >
                却没有一首，写给今晚的你
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** SHOT 4 (419..591): 倒带符号 ◀◀ × 同心古铜迷宫（乐理/编曲/进棚/英文门槛高墙） */
const Shot04RewindMaze: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 419);
  const rewindOp = interpolate(local, [0, 8, 24, 34], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mazeOp = interpolate(local, [22, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const barriers = [
    { r: 455, text: "昂贵录音棚", angle: -34, dist: 560 },
    { r: 455, text: "专业编曲软件", angle: 150, dist: 575 },
    { r: 455, text: "乐理与和声门槛", angle: 28, dist: 585 },
    { r: 455, text: "复杂英文参数", angle: -148, dist: 575 },
  ];

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #173446 0%, #0A1B27 78%)` }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Main Concentric Golden Maze */}
        <g transform="translate(960, 520)" opacity={mazeOp}>
          {[95, 140, 185, 230, 275, 320, 365, 410, 455].map((rad, i) => {
            const rot = (i % 2 === 0 ? 1 : -1) * (local * (0.35 + i * 0.06) + i * 42);
            const dash = `${rad * 1.15} ${rad * 0.42} ${rad * 0.9} ${rad * 0.35}`;
            return (
              <circle
                key={i}
                cx={0}
                cy={0}
                r={rad}
                fill="none"
                stroke={i % 3 === 0 ? P.gold : P.mutedTeal}
                strokeWidth={i % 2 === 0 ? 5.5 : 4}
                strokeDasharray={dash}
                strokeLinecap="round"
                transform={`rotate(${rot})`}
                opacity={0.78}
              />
            );
          })}

          {/* Trapped cinnabar marbles circling outer rings unable to reach center */}
          {[0, 1, 2, 3, 4].map((m) => {
            const rad = 208 + m * 56;
            const ang = (local * (0.028 - m * 0.003) + m * 1.35) * (m % 2 === 0 ? 1 : -1);
            return <circle key={m} cx={Math.cos(ang) * rad} cy={Math.sin(ang) * rad} r={10} fill={P.cinnabarLight} />;
          })}

          {/* Glowing locked music core */}
          <circle cx={0} cy={0} r={62} fill={P.cinnabar} />
          <circle cx={0} cy={0} r={74} fill="none" stroke={P.goldBright} strokeWidth={2} opacity={0.8} />
          <text
            x={0}
            y={22}
            textAnchor="middle"
            fill={P.ivory}
            fontFamily={ORIGAMI_SERIF}
            fontSize={62}
            fontWeight={700}
          >
            ♪
          </text>

          {/* Clean barrier labels placed gracefully outside the outermost ring with subtle leader lines */}
          {barriers.map((b, idx) => {
            const rad = (b.angle * Math.PI) / 180;
            const anchorX = Math.cos(rad) * b.r;
            const anchorY = Math.sin(rad) * b.r;
            const lx = Math.cos(rad) * b.dist;
            const ly = Math.sin(rad) * (b.dist * 0.68);
            return (
              <g key={idx} opacity={interpolate(local, [35 + idx * 14, 52 + idx * 14], [0, 0.94], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <line x1={anchorX} y1={anchorY} x2={lx * 0.88} y2={ly} stroke={P.gold} strokeWidth={1.3} opacity={0.55} />
                <circle cx={anchorX} cy={anchorY} r={5} fill={P.goldBright} />
                <text
                  x={lx}
                  y={ly + 8}
                  textAnchor="middle"
                  fill={P.goldBright}
                  fontFamily={ORIGAMI_SERIF}
                  fontSize={27}
                  letterSpacing="0.08em"
                >
                  {b.text}
                </text>
              </g>
            );
          })}
        </g>

        {/* Opening Tape Rewind Triangles ◀◀ */}
        {rewindOp > 0.01 && (
          <g transform="translate(960, 520)" opacity={rewindOp}>
            <polygon points="-110,0 10,-72 10,72" fill={P.goldBright} />
            <polygon points="10,0 130,-72 130,72" fill={P.goldBright} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 5 (591..729): 3D 旋转粒子星球 → 瞬间炸裂化作横贯银幕的金色声浪星河 */
const Shot05ParticleSphere: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 591);
  const explode = interpolate(local, [58, 108], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowR = interpolate(explode, [0, 1], [280, 520]);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 48%, #153447 0%, #091722 76%)` }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="sphereHalo">
            <stop offset="0%" stopColor={P.goldBright} stopOpacity="0.24" />
            <stop offset="60%" stopColor={P.mutedTeal} stopOpacity="0.08" />
            <stop offset="100%" stopColor="#091722" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={960} cy={510} r={glowR} fill="url(#sphereHalo)" />

        {/* Subtle golden acoustic wave centerline emerging after explosion */}
        {explode > 0.35 && (
          <path
            d={Array.from({ length: 80 })
              .map((_, i) => {
                const t = i / 79;
                const x = 150 + t * 1620;
                const y = 510 + Math.sin((t - 0.5) * Math.PI * 3.6 + local * 0.075) * 130;
                return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(" ")}
            fill="none"
            stroke={P.gold}
            strokeWidth={2}
            opacity={interpolate(explode, [0.35, 1], [0, 0.5])}
          />
        )}

        <ParticleSphereField cx={960} cy={510} radius={265} frame={local} explodeProgress={explode} count={250} />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 6 (729..883): 同心古铜声纹回响 × 宋体电影金句 × 朱砂心电脉搏 */
const Shot06SerifManifesto: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 729);
  const pulseX = interpolate(local, [24, 128], [0, 1920], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Horizontal heartbeat waveform piercing center
  const pulsePath = `M 0 540 L 760 540 L 820 540 L 855 495 L 892 610 L 948 390 L 1004 635 L 1042 515 L 1085 540 L 1920 540`;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #163042 0%, #091722 82%)` }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {/* Concentric antique-gold vinyl/fingerprint rings slowly breathing */}
        <g transform="translate(960, 540)" opacity={0.32}>
          {Array.from({ length: 14 }).map((_, i) => {
            const rad = 160 + i * 54 + Math.sin(local * 0.03 + i * 0.5) * 8;
            return (
              <circle
                key={i}
                cx={0}
                cy={0}
                r={rad}
                fill="none"
                stroke={P.gold}
                strokeWidth={1.3}
                strokeDasharray={i % 2 === 0 ? "18 10" : "none"}
              />
            );
          })}
        </g>

        {/* Clipped vermilion heartbeat pulse sweeping across */}
        <defs>
          <clipPath id="pulseReveal">
            <rect x={0} y={320} width={pulseX} height={420} />
          </clipPath>
        </defs>
        <path
          d={pulsePath}
          fill="none"
          stroke={P.cinnabar}
          strokeWidth={3.5}
          opacity={0.78}
          clipPath="url(#pulseReveal)"
        />
        {pulseX > 10 && pulseX < 1910 && <circle cx={pulseX} cy={540} r={8} fill={P.cinnabarLight} />}
      </svg>

      {/* Center Editorial Serif Manifesto */}
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        <EditorialSerifTitle
          eyebrow="EXPRESSION BELONGS TO HUMANS"
          line1="算法擅长复制好听"
          line2="却写不出你的那一晚"
          enterFrame={735}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** SHOT 7 (883..1093): Art-Deco 透视拱廊光门穿越 → 三股发光丝带汇流（话 / 图 / 哼） */
const Shot07ArchAndStreams: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 883);
  // 0..92: Art-Deco colonnade perspective tunnel; 82..210: 3 luminous streams (话/图/哼) converging!
  const streamOp = interpolate(local, [82, 102], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1D2A" }}>
      {/* Part A: Art-Deco Arched Colonnade Perspective Tunnel */}
      <AbsoluteFill style={{ opacity: 1 - streamOp }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="archSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#143242" />
              <stop offset="52%" stopColor="#A65A38" />
              <stop offset="100%" stopColor="#E6B06C" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#archSky)" />
          <RetroScanlineOrb cx={960} cy={540} r={220} variant="dawn" glowIntensity={0.55} idSuffix="s7sun" />

          {/* Perspective floor grid lines */}
          {Array.from({ length: 13 }).map((_, i) => {
            const xBottom = -200 + i * 195;
            return <line key={i} x1={960} y1={590} x2={xBottom} y2={1080} stroke={P.goldBright} strokeWidth={1.4} opacity={0.4} />;
          })}

          {/* Zooming concentric architectural arches */}
          {Array.from({ length: 10 }).map((_, i) => {
            const depth = ((i * 0.1 + local * 0.008) % 1);
            const scale = 0.24 + depth * depth * 1.45;
            const w = 1280 * scale;
            const h = 920 * scale;
            const op = interpolate(depth, [0, 0.15, 0.85, 1], [0, 0.92, 0.92, 0]);
            return (
              <g key={i} transform={`translate(960, ${560 + depth * 110})`} opacity={op}>
                <path
                  d={`M ${-w / 2} ${h * 0.48} L ${-w / 2} ${-h * 0.1} A ${w / 2} ${h * 0.42} 0 0 1 ${w / 2} ${-h * 0.1} L ${w / 2} ${h * 0.48}`}
                  fill="none"
                  stroke="#0C202E"
                  strokeWidth={28 * scale}
                />
                <path
                  d={`M ${-w / 2} ${h * 0.48} L ${-w / 2} ${-h * 0.1} A ${w / 2} ${h * 0.42} 0 0 1 ${w / 2} ${-h * 0.1} L ${w / 2} ${h * 0.48}`}
                  fill="none"
                  stroke={P.gold}
                  strokeWidth={2.2}
                  opacity={0.7}
                />
              </g>
            );
          })}

          {/* Origami Songbird gliding through the sunlit archway */}
          <OrigamiSongbird
            x={960}
            y={525 + Math.sin(local * 0.12) * 18}
            scale={interpolate(local, [0, 90], [1.45, 0.95])}
            flapPhase={local * 0.34}
            trail
          />
        </svg>
      </AbsoluteFill>

      {/* Part B: 3 Luminous Streams (话 / 图 / 哼) Converging into One Radiant Songbird */}
      {streamOp > 0.01 && (
        <AbsoluteFill style={{ opacity: streamOp, background: `radial-gradient(circle at 72% 50%, #183648 0%, #091722 76%)` }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {[
              { label: "话", sub: "一句话", y0: 250, color: P.goldBright },
              { label: "图", sub: "一张照片", y0: 520, color: P.ivory },
              { label: "哼", sub: "一段哼唱", y0: 790, color: P.cinnabarLight },
            ].map((s, idx) => {
              const pathD = `M 310 ${s.y0} C 720 ${s.y0}, 980 520, 1400 520 L 1860 520`;
              return (
                <g key={idx}>
                  <path d={pathD} fill="none" stroke={s.color} strokeWidth={2.2} opacity={0.5} />
                  {/* Animated glowing data dashes flowing along bezier */}
                  {Array.from({ length: 22 }).map((__, k) => {
                    const t = ((k / 22 + local * 0.011 + idx * 0.13) % 1);
                    const inv = 1 - t;
                    // Cubic bezier evaluation from (310, y0) -> (720, y0) -> (980, 520) -> (1400, 520)
                    const px =
                      t < 0.78
                        ? (() => {
                            const u = t / 0.78;
                            const iu = 1 - u;
                            return iu ** 3 * 310 + 3 * iu ** 2 * u * 720 + 3 * iu * u ** 2 * 980 + u ** 3 * 1400;
                          })()
                        : 1400 + ((t - 0.78) / 0.22) * 460;
                    const py =
                      t < 0.78
                        ? (() => {
                            const u = t / 0.78;
                            const iu = 1 - u;
                            return iu ** 3 * s.y0 + 3 * iu ** 2 * u * s.y0 + 3 * iu * u ** 2 * 520 + u ** 3 * 520;
                          })()
                        : 520 + Math.sin(t * 25 + idx) * 6;
                    const jitter = (pseudo(k * 17 + idx * 5) - 0.5) * 44 * Math.max(0.15, 1 - t * 1.15);
                    return (
                      <rect
                        key={k}
                        x={px - 14}
                        y={py + jitter - 3}
                        width={28}
                        height={6}
                        rx={3}
                        fill={s.color}
                        opacity={0.45 + 0.5 * inv}
                      />
                    );
                  })}

                  {/* Minimalist left serif emblem */}
                  <circle cx={260} cy={s.y0} r={54} fill="#0D2230" stroke={s.color} strokeWidth={2.4} />
                  <circle cx={260} cy={s.y0} r={44} fill="none" stroke={s.color} strokeWidth={1} opacity={0.45} />
                  <text
                    x={260}
                    y={s.y0 + 16}
                    textAnchor="middle"
                    fill={s.color}
                    fontFamily={ORIGAMI_SERIF}
                    fontSize={44}
                    fontWeight={700}
                  >
                    {s.label}
                  </text>
                  <text
                    x={260}
                    y={s.y0 + 84}
                    textAnchor="middle"
                    fill={P.ivory}
                    fontFamily={ORIGAMI_SANS}
                    fontSize={21}
                    opacity={0.78}
                    letterSpacing="0.08em"
                  >
                    {s.sub}
                  </text>
                </g>
              );
            })}

            {/* Convergence focal halo + reborn Vermilion Origami Songbird */}
            <circle cx={1415} cy={520} r={145} fill={P.goldBright} opacity={0.14} />
            <circle cx={1415} cy={520} r={96} fill="none" stroke={P.gold} strokeWidth={1.6} opacity={0.55} />
            <OrigamiSongbird
              x={1425}
              y={520 + Math.sin(local * 0.14) * 10}
              scale={1.58}
              rotation={-4}
              flapPhase={local * 0.36}
            />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** SHOT 8A (1093..1260): 暖羊皮纸工坊 · 像和制作人聊天一样改旋律（无假手机壳！） */
const Shot08AConversationalCraft: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 1093);
  const drawProg = interpolate(local, [12, 130], [0.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const morphWarm = interpolate(local, [52, 118], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Build musical manuscript wave that smoothly transforms from jagged rigid steps -> lush singing melody
  const pts: Array<[number, number]> = [];
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = 180 + t * 1560;
    const rawY = 550 + ((i % 12 < 6 ? -1 : 1) * 70 * Math.sin(t * Math.PI * 2.5));
    const smoothY = 550 - Math.sin(t * Math.PI * 2.8) * 118 - Math.sin(t * Math.PI * 5.6) * 28;
    const y = rawY + (smoothY - rawY) * morphWarm;
    pts.push([x, y]);
  }
  const cut = Math.max(2, Math.floor(drawProg * N));
  const sub = pts.slice(0, cut);
  const d = sub.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const tip = sub[sub.length - 1];

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #F1E5CF 0%, #E5D4B3 100%)` }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Musical 5-line stave across archival parchment */}
        {[0, 1, 2, 3, 4].map((l) => (
          <line key={l} x1={120} y1={430 + l * 60} x2={1800} y2={430 + l * 60} stroke="#A88E66" strokeWidth={1.6} opacity={0.58} />
        ))}
        {/* Subtle vertical measure bars */}
        {[180, 570, 960, 1350, 1740].map((bx, i) => (
          <line key={i} x1={bx} y1={430} x2={bx} y2={670} stroke="#A88E66" strokeWidth={1.4} opacity={0.45} />
        ))}

        {/* Top literary header */}
        <text x={960} y={170} textAnchor="middle" fill={P.ink} fontFamily={ORIGAMI_SERIF} fontSize={54} fontWeight={700} letterSpacing="0.1em">
          MELO 音乐 · 像和制作人对话一样写歌
        </text>
        <line x1={620} y1={202} x2={1300} y2={202} stroke={P.cinnabar} strokeWidth={2} opacity={0.7} />

        {/* Floating editorial dialogue cues cleanly above pen travel zone */}
        <g opacity={interpolate(local, [18, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <rect x={220} y={232} width={450} height={64} rx={4} fill="#183242" />
          <text x={445} y={273} textAnchor="middle" fill={P.ivory} fontFamily={ORIGAMI_SANS} fontSize={26}>
            “副歌慢半拍，多一点晚风呼吸感”
          </text>
        </g>

        <g opacity={interpolate(local, [62, 82], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <rect x={1120} y={232} width={560} height={64} rx={4} fill={P.cinnabar} />
          <text x={1400} y={273} textAnchor="middle" fill={P.ivory} fontFamily={ORIGAMI_SANS} fontSize={26}>
            “主歌指弹木吉他，副歌加入温暖大提琴”
          </text>
        </g>

        {/* Sculpted melody curve */}
        <path d={d} fill="none" stroke={P.ink} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
        {/* Warm golden harmonic shadow below */}
        <path
          d={d}
          fill="none"
          stroke={P.cinnabar}
          strokeWidth={2.5}
          opacity={morphWarm * 0.72}
          transform="translate(0, 14)"
        />

        {/* Tilted Vermilion Fountain Pen sculpting the melody (compact height so it never clips top tags) */}
        <g transform={`translate(${tip[0]}, ${tip[1]}) rotate(38)`}>
          <polygon points="0,0 -11,-40 11,-40" fill={P.gold} />
          <line x1={0} y1={0} x2={0} y2={-24} stroke={P.ink} strokeWidth={2} />
          <rect x={-13} y={-205} width={26} height={165} rx={5} fill="#163040" />
          <rect x={-13} y={-74} width={26} height={12} fill={P.gold} />
          <rect x={-4} y={-190} width={8} height={105} fill={P.cinnabar} opacity={0.85} />
        </g>

        {/* Bottom 3 subtle capability pillars */}
        {[
          { k: "中文直觉对话", s: "告别复杂英文参数" },
          { k: "多模态一键成歌", s: "文案 · 照片 · 哼唱皆可" },
          { k: "保留每版历史", s: "局部微调不重抽盲盒" },
        ].map((item, idx) => {
          const ix = 420 + idx * 540;
          return (
            <g key={idx} transform={`translate(${ix}, 804)`} opacity={interpolate(local, [30 + idx * 18, 48 + idx * 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <circle cx={0} cy={-38} r={6} fill={P.cinnabar} />
              <text x={0} y={0} textAnchor="middle" fill={P.ink} fontFamily={ORIGAMI_SERIF} fontSize={32} fontWeight={700}>
                {item.k}
              </text>
              <text x={0} y={38} textAnchor="middle" fill="#5A4C38" fontFamily={ORIGAMI_SANS} fontSize={22}>
                {item.s}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 8B (1260..1428): 12 分轨金色声谱控制台 × 实体朱砂商用火漆印章（致敬原片柱状仪表与红印！） */
const Shot08BTwelveStemsAndSeal: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 1260);
  const { fps } = useVideoConfig();
  const stems = ["人声", "吉他", "钢琴", "大提琴", "二胡", "古筝", "笛箫", "弦乐", "鼓组", "贝斯", "和声", "氛围"];

  const stampDrop = spring({ frame: Math.max(0, local - 86), fps, config: { damping: 14, stiffness: 180 } });
  const stampScale = interpolate(stampDrop, [0, 1], [2.4, 1]);
  const stampOp = interpolate(stampDrop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0D1E2B 0%, #142B3B 100%)` }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Left/Center: 12 tall brass-framed luminous stem columns */}
        <g transform="translate(110, 145)">
          <text x={0} y={0} fill={P.goldBright} fontFamily={ORIGAMI_SERIF} fontSize={38} fontWeight={700} letterSpacing="0.08em">
            最高 12 分轨 · 无损 WAV 与 MIDI 导出
          </text>
          <line x1={0} y1={24} x2={1060} y2={24} stroke={P.gold} strokeWidth={1.4} opacity={0.5} />

          {stems.map((name, i) => {
            const colX = i * 90;
            const targetFill = 9 + Math.floor(pseudo(i * 19 + 4) * 10);
            const activeBars = Math.round(
              interpolate(local, [i * 3, 28 + i * 4], [0, targetFill], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) +
                Math.sin(local * 0.18 + i * 0.9) * 1.6,
            );
            return (
              <g key={name} transform={`translate(${colX}, 56)`}>
                <rect x={0} y={0} width={72} height={640} rx={4} fill="#091620" stroke={P.goldMuted} strokeWidth={1.6} opacity={0.9} />
                {Array.from({ length: 20 }).map((_, b) => {
                  const barIdx = 19 - b; // bottom up
                  const lit = barIdx < activeBars;
                  const fill =
                    barIdx >= 16 ? P.cinnabarLight : barIdx >= 12 ? P.goldBright : P.paleTeal;
                  return (
                    <rect
                      key={b}
                      x={10}
                      y={16 + b * 26}
                      width={52}
                      height={18}
                      rx={2}
                      fill={lit ? fill : "#142B3A"}
                      opacity={lit ? 0.92 : 0.45}
                    />
                  );
                })}
                {/* Bottom tactile red/gold indicator light */}
                <circle cx={36} cy={584} r={16} fill={activeBars > 11 ? P.cinnabar : P.goldMuted} />
                <text x={36} y={626} textAnchor="middle" fill={P.ivory} fontFamily={ORIGAMI_SANS} fontSize={18} opacity={0.86}>
                  {name}
                </text>
              </g>
            );
          })}
        </g>

        {/* Right: Archival Commercial Ownership Certificate + Physical Red Seal Stamp */}
        <g transform="translate(1285, 210)">
          <rect
            x={0}
            y={0}
            width={515}
            height={610}
            rx={6}
            fill={P.parchment}
            stroke={P.gold}
            strokeWidth={3}
          />
          <rect x={18} y={18} width={479} height={574} fill="none" stroke={P.goldMuted} strokeWidth={1.2} />
          <text x={257} y={102} textAnchor="middle" fill={P.ink} fontFamily={ORIGAMI_SERIF} fontSize={42} fontWeight={700} letterSpacing="0.14em">
            商用归属证明
          </text>
          <line x1={90} y1={134} x2={425} y2={134} stroke={P.ink} strokeWidth={1.5} opacity={0.45} />

          {[
            "完整作品商用版权",
            "支持 QQ · 网易云 · 汽水发行",
            "六大方言与八大国风民乐精调",
            "国内直连 · 会员合规保障",
          ].map((line, i) => (
            <g key={i} transform={`translate(66, ${210 + i * 62})`}>
              <circle cx={0} cy={-8} r={5} fill={P.cinnabar} />
              <text x={22} y={0} fill="#25343F" fontFamily={ORIGAMI_SANS} fontSize={25} fontWeight={500}>
                {line}
              </text>
            </g>
          ))}

          {/* Physical Vermilion Circular Stamp ("商") thumping onto bottom-right */}
          {local >= 84 && (
            <g transform={`translate(356, 488) scale(${stampScale}) rotate(-10)`} opacity={stampOp}>
              <circle cx={0} cy={0} r={74} fill="none" stroke={P.cinnabar} strokeWidth={6} />
              <circle cx={0} cy={0} r={62} fill="none" stroke={P.cinnabar} strokeWidth={2} strokeDasharray="5 4" />
              <circle cx={0} cy={0} r={54} fill={P.cinnabar} opacity={0.14} />
              <text x={0} y={24} textAnchor="middle" fill={P.cinnabar} fontFamily={ORIGAMI_SERIF} fontSize={68} fontWeight={700}>
                商
              </text>
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 9 (1428..1545): 复古机械拨动开关（静默 → 开唱）点亮金线 → 纸艺黑胶旋转落针 */
const Shot09SwitchAndVinyl: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 1428);
  const { fps } = useVideoConfig();
  const flip = spring({ frame: Math.max(0, local - 24), fps, config: { damping: 14, stiffness: 170 } });
  const knobX = interpolate(flip, [0, 1], [790, 1130]);
  const vinylOp = interpolate(local, [58, 76], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vinylSpin = Math.max(0, local - 58) * 3.8;
  const armAngle = interpolate(local, [68, 102], [-26, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #58281D 0%, #1F1215 84%)` }}>
      {/* Part A: Tactile Vintage Mechanical Toggle Switch */}
      <AbsoluteFill style={{ opacity: 1 - vinylOp }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Symmetrical brass circuit traces branching left & right */}
          {[-210, -105, 0, 105, 210].map((dy, idx) => {
            const lit = flip > 0.55;
            const c = lit ? P.goldBright : "#354954";
            return (
              <g key={idx}>
                <polyline
                  points={`0,${520 + dy * 1.45} 340,${520 + dy * 1.45} 470,${520 + dy * 0.72} 660,${520 + dy * 0.72}`}
                  fill="none"
                  stroke={c}
                  strokeWidth={lit ? 5 : 4}
                />
                <polyline
                  points={`1920,${520 + dy * 1.45} 1580,${520 + dy * 1.45} 1450,${520 + dy * 0.72} 1260,${520 + dy * 0.72}`}
                  fill="none"
                  stroke={c}
                  strokeWidth={lit ? 5 : 4}
                />
              </g>
            );
          })}

          {/* Heavy dark slate chassis box with brass corners */}
          <rect x={650} y={320} width={620} height={400} rx={22} fill="#122735" stroke={P.gold} strokeWidth={4} />
          {[
            [682, 352],
            [1238, 352],
            [682, 688],
            [1238, 688],
          ].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={by} r={9} fill={P.goldMuted} />
          ))}

          {/* Top segmented status bar */}
          {Array.from({ length: 24 }).map((_, i) => {
            const lit = i / 24 <= flip;
            return (
              <rect
                key={i}
                x={724 + i * 20}
                y={368}
                width={12}
                height={24}
                rx={2}
                fill={lit ? P.goldBright : "#234254"}
              />
            );
          })}

          {/* Track slot */}
          <rect x={734} y={448} width={452} height={134} rx={67} fill="#08151E" stroke="#2D5163" strokeWidth={3} />

          {/* Big Vermilion Mechanical Knob */}
          <circle cx={knobX} cy={515} r={56} fill={P.cinnabar} stroke={P.goldBright} strokeWidth={4} />
          <circle cx={knobX} cy={515} r={34} fill={P.cinnabarLight} opacity={0.55} />

          <text
            x={960}
            y={662}
            textAnchor="middle"
            fill={flip > 0.55 ? P.goldBright : "#86A3AD"}
            fontFamily={ORIGAMI_SERIF}
            fontSize={38}
            letterSpacing="0.24em"
            fontWeight={700}
          >
            {flip > 0.55 ? "ON · 晚风开唱" : "OFF · 静默"}
          </text>
        </svg>
      </AbsoluteFill>

      {/* Part B: Paper-Craft 33-RPM Vinyl Disc + Brass Tonearm */}
      {vinylOp > 0.01 && (
        <AbsoluteFill style={{ opacity: vinylOp, background: `radial-gradient(circle at 50% 50%, #1B3748 0%, #091620 82%)` }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <g transform={`translate(960, 520) rotate(${vinylSpin})`}>
              <circle cx={0} cy={0} r={330} fill="#0D1922" stroke={P.goldMuted} strokeWidth={3} />
              {[155, 190, 225, 260, 295].map((r, i) => (
                <circle key={i} cx={0} cy={0} r={r} fill="none" stroke="#234152" strokeWidth={1.6} />
              ))}
              {/* Specular groove shimmer arcs */}
              <path d="M -270 -140 A 305 305 0 0 1 -130 -275" fill="none" stroke={P.goldBright} strokeWidth={8} opacity={0.18} />
              <path d="M 130 275 A 305 305 0 0 1 270 140" fill="none" stroke={P.goldBright} strokeWidth={8} opacity={0.18} />
              {/* Center Sunset Disc Label */}
              <RetroScanlineOrb cx={0} cy={0} r={116} variant="sunset" glowIntensity={0.2} scanlineCount={10} idSuffix="vinyl" />
              <circle cx={0} cy={0} r={16} fill="#091620" stroke={P.goldBright} strokeWidth={2.5} />
            </g>

            {/* Brass Tonearm lowering smoothly onto vinyl */}
            <g transform={`translate(1330, 240) rotate(${armAngle})`}>
              <circle cx={0} cy={0} r={34} fill="#183242" stroke={P.gold} strokeWidth={4} />
              <line x1={0} y1={0} x2={-110} y2={355} stroke={P.goldBright} strokeWidth={10} strokeLinecap="round" />
              <rect x={-128} y={338} width={34} height={54} rx={5} fill={P.cinnabar} transform="rotate(18, -110, 365)" />
            </g>
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** SHOT 10 (SPOTLIGHT 1545..1821, 11.5s): 100% REAL MELO LIVE-GENERATED SONG CHORUS BLOOM!
 * 枯树冬雪 → 满树朱砂暖白繁花绽放 + 和风木格窗缓缓推开 + 真实 MELO 同步歌词 + 金线呼吸声波 */
const Shot10MeloChorusBloom: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 1545);
  const sec = local / 24;
  // Dawn warmth blooms swiftly between 0.3s and 4.5s as chorus vocals open!
  const bloom = interpolate(local, [8, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shojiOpen = interpolate(local, [12, 84], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shojiSlide = shojiOpen * shojiOpen * (3 - 2 * shojiOpen) * 440;

  // Synced real lyrics from night_breeze.lrc (starting cleanly at 218.95s -> offset 0s)
  const activeLyric =
    sec < 3.45
      ? "合上屏幕，刚好晚风路过"
      : sec < 6.75
        ? "吹散了紧绷，吹软了夜色"
        : "敬每一个认真生活着的你和我";

  const lyricKey = sec < 3.45 ? 0 : sec < 6.75 ? 1 : 2;
  const lyricLocalFrame = lyricKey === 0 ? local : lyricKey === 1 ? local - 83 : local - 162;
  const lyricOp = interpolate(lyricLocalFrame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Tree branches coordinates (stylized geometric sakura/plum tree)
  const branches = [
    "M 960 960 L 960 590",
    "M 960 660 L 740 460 L 580 390",
    "M 740 460 L 660 280",
    "M 960 640 L 1180 445 L 1350 375",
    "M 1180 445 L 1255 270",
    "M 960 590 L 850 340 L 780 215",
    "M 960 590 L 1075 335 L 1145 205",
    "M 850 340 L 960 225",
    "M 1075 335 L 985 245",
  ];

  // Blossom cluster points along crown
  const blossoms = Array.from({ length: 82 }).map((_, i) => {
    const angle = pseudo(i * 17 + 1) * Math.PI * 1.15 - Math.PI * 1.075;
    const dist = 120 + pseudo(i * 23 + 3) * 320;
    const bx = 960 + Math.cos(angle) * dist * 1.18;
    const by = 520 + Math.sin(angle) * dist * 0.88;
    const threshold = pseudo(i * 31 + 7) * 0.72;
    const sz = 10 + pseudo(i * 13 + 5) * 18;
    const color = i % 3 === 0 ? P.cinnabarLight : i % 3 === 1 ? "#FCE6D4" : "#F2A27A";
    return { bx, by, threshold, sz, color };
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${bloom > 0.5 ? "#173242" : "#0B1B28"} 0%, ${bloom > 0.3 ? "#8D4C35" : "#152C3D"} 58%, ${bloom > 0.2 ? "#E5AF6D" : "#1C3B4C"} 100%)`,
      }}
    >
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Warm dawn radial wash rising behind tree */}
        <defs>
          <radialGradient id="dawnWash" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#FCE0A6" stopOpacity={bloom * 0.72} />
            <stop offset="52%" stopColor="#D67C47" stopOpacity={bloom * 0.42} />
            <stop offset="100%" stopColor="#0C1E2B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#dawnWash)" />

        {/* Rising warm retro scanline sun behind crown */}
        <g opacity={0.35 + bloom * 0.65}>
          <RetroScanlineOrb cx={960} cy={interpolate(bloom, [0, 1], [540, 420])} r={235} variant="dawn" glowIntensity={0.55} idSuffix="s10dawn" />
        </g>

        {/* Distant dark layered mountains */}
        <path d="M 0 920 Q 320 790 640 880 T 1280 860 T 1920 890 L 1920 1080 L 0 1080 Z" fill="#102533" />

        {/* Geometric dark tree trunk & branches */}
        <g stroke="#24161A" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={branches[0]} strokeWidth={28} />
          {branches.slice(1).map((bd, i) => (
            <path key={i} d={bd} strokeWidth={i < 4 ? 14 : 9} />
          ))}
          {/* Inner ivory highlight line on trunk matching reference aesthetic */}
          <path d="M 956 960 L 956 595" stroke="#F7E7CE" strokeWidth={2.2} opacity={0.45} />
        </g>

        {/* Blossoms popping open across the entire tree crown! */}
        {blossoms.map((b, i) => {
          const p = interpolate(bloom, [b.threshold, b.threshold + 0.28], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (p <= 0.01) return null;
          const sway = Math.sin(local * 0.05 + i) * 3;
          return (
            <g key={i} transform={`translate(${b.bx + sway}, ${b.by}) scale(${p})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx={0}
                  cy={-b.sz * 0.55}
                  rx={b.sz * 0.34}
                  ry={b.sz * 0.55}
                  fill={b.color}
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx={0} cy={0} r={b.sz * 0.22} fill={P.goldBright} />
            </g>
          );
        })}

        {/* Floating petals & snow drifting softly */}
        {Array.from({ length: 30 }).map((_, i) => {
          const px = ((i * 163 + local * (1.2 + (i % 3) * 0.5)) % 2040) - 60;
          const py = ((i * 117 + local * (0.9 + (i % 4) * 0.35)) % 1140) - 40;
          const rot = local * 2.2 + i * 35;
          return (
            <ellipse
              key={i}
              cx={px}
              cy={py}
              rx={bloom > 0.35 ? 7 : 3}
              ry={bloom > 0.35 ? 4 : 3}
              fill={bloom > 0.35 ? (i % 2 === 0 ? "#FCE5D2" : P.cinnabarLight) : "#FFFFFF"}
              opacity={0.72}
              transform={`rotate(${rot}, ${px}, ${py})`}
            />
          );
        })}

        {/* Left & Right Wooden Lattice Shoji Doors smoothly parting open */}
        <g transform={`translate(${-shojiSlide}, 0)`} opacity={0.94}>
          <rect x={0} y={0} width={440} height={1080} fill="rgba(18, 28, 36, 0.34)" stroke="#2A1D1B" strokeWidth={18} />
          {[110, 220, 330].map((lx) => (
            <line key={lx} x1={lx} y1={0} x2={lx} y2={1080} stroke="#2A1D1B" strokeWidth={8} />
          ))}
          {[180, 360, 540, 720, 900].map((ly) => (
            <line key={ly} x1={0} y1={ly} x2={440} y2={ly} stroke="#2A1D1B" strokeWidth={8} />
          ))}
        </g>
        <g transform={`translate(${shojiSlide}, 0)`} opacity={0.94}>
          <rect x={1480} y={0} width={440} height={1080} fill="rgba(18, 28, 36, 0.34)" stroke="#2A1D1B" strokeWidth={18} />
          {[1590, 1700, 1810].map((lx) => (
            <line key={lx} x1={lx} y1={0} x2={lx} y2={1080} stroke="#2A1D1B" strokeWidth={8} />
          ))}
          {[180, 360, 540, 720, 900].map((ly) => (
            <line key={ly} x1={1480} y1={ly} x2={1920} y2={ly} stroke="#2A1D1B" strokeWidth={8} />
          ))}
        </g>

        {/* Bottom window sill & resting Origami Songbird listening to the song */}
        <rect x={0} y={952} width={1920} height={128} fill="#141C24" />
        <line x1={0} y1={952} x2={1920} y2={952} stroke={P.gold} strokeWidth={2} opacity={0.65} />
        <OrigamiSongbird x={310} y={918} scale={1.12} rotation={-3} flapPhase={0.4 + Math.sin(local * 0.08) * 0.16} />

        {/* Delicate live golden audio spectrum centered along window sill */}
        <g transform="translate(960, 1020)">
          {Array.from({ length: 37 }).map((_, i) => {
            const offset = i - 18;
            const env = Math.cos((offset / 19) * Math.PI * 0.5);
            const h = 6 + Math.abs(Math.sin(local * 0.26 + i * 0.55) * Math.cos(local * 0.13 + i * 0.25)) * 34 * env;
            return (
              <rect
                key={i}
                x={offset * 14 - 2.5}
                y={-h / 2}
                width={5}
                height={h}
                rx={2.5}
                fill={P.goldBright}
                opacity={0.78}
              />
            );
          })}
        </g>
      </svg>

      {/* Pure Authentic MELO Song Tag & Live Synced Cinema Lyrics (ZERO bulky boxes!) */}
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          bottom: 148,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 18,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: ORIGAMI_SANS,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: "0.18em",
            color: P.goldBright,
            textShadow: "0 3px 16px rgba(6,12,18,0.92)",
          }}
        >
          ▶ MELO 真实生成原声 · 《合上屏幕，晚风路过》
        </div>
        <div
          style={{
            fontFamily: ORIGAMI_SERIF,
            fontSize: 60,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#FFFFFF",
            opacity: lyricOp,
            transform: `translateY(${interpolate(lyricOp, [0, 1], [14, 0])}px)`,
            textShadow: "0 6px 32px rgba(6, 12, 18, 0.92)",
          }}
        >
          “{activeLyric}”
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** SHOT 11 (1821..1985): 暴雨灯塔朱砂纸船 → 破晓暖金群山与万千折纸雀齐飞 */
const Shot11LighthouseToFlock: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 1821);
  const dawnOp = interpolate(local, [68, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boatY = 665 + Math.sin(local * 0.16) * 16;
  const boatTilt = Math.sin(local * 0.16 - 0.5) * 9;
  const beamAngle = -14 + Math.sin(local * 0.05) * 7;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1D2A" }}>
      {/* Part A: Geometric Stormy Sea + Striped Lighthouse + Vermilion Origami Boat */}
      <AbsoluteFill style={{ opacity: 1 - dawnOp, background: "linear-gradient(180deg, #091722 0%, #143242 100%)" }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Slanted silver rain streaks */}
          {Array.from({ length: 42 }).map((_, i) => {
            const rx = ((i * 89 + local * 5.5) % 2100) - 90;
            const ry = ((i * 131 + local * 18) % 1160) - 60;
            return <line key={i} x1={rx} y1={ry} x2={rx - 18} y2={ry + 42} stroke="#D4E8EC" strokeWidth={1.6} opacity={0.28} />;
          })}

          {/* Sweeping golden lighthouse beam */}
          <g transform={`translate(1485, 290) rotate(${beamAngle})`}>
            <polygon points="0,0 -1520,-220 -1520,160" fill={P.goldBright} opacity={0.22} />
          </g>

          {/* Tall Geometric Lighthouse on rocky cliff */}
          <g transform="translate(1485, 240)">
            <polygon points="-44,30 44,30 0,-28" fill={P.cinnabar} />
            <rect x={-32} y={30} width={64} height={54} fill={P.goldBright} />
            <polygon points="-38,84 38,84 58,360 -58,360" fill={P.parchment} />
            <polygon points="-44,155 44,155 49,225 -49,225" fill={P.cinnabar} />
            <polygon points="-53,290 53,290 58,350 -58,350" fill={P.cinnabar} />
          </g>

          {/* Layered scalloped geometric ocean waves */}
          {[
            { y: 610, fill: "#1A4252", speed: 1.6 },
            { y: 690, fill: "#285E6F", speed: -2.1 },
            { y: 785, fill: "#143544", speed: 2.6 },
          ].map((w, idx) => (
            <g key={idx}>
              <path
                d={
                  `M -120 ${w.y} ` +
                  Array.from({ length: 14 })
                    .map((_, k) => {
                      const wx = -120 + k * 180 + Math.sin(local * 0.06 + idx) * 28 * w.speed;
                      return `Q ${wx + 90} ${w.y - 68} ${wx + 180} ${w.y}`;
                    })
                    .join(" ") +
                  ` L 2100 1120 L -120 1120 Z`
                }
                fill={w.fill}
                stroke="#6BA4AE"
                strokeWidth={2}
                opacity={0.94}
              />
              {idx === 1 && <OrigamiBoat x={580 + local * 2.8} y={boatY} scale={1.75} tilt={boatTilt} />}
            </g>
          ))}
        </svg>
      </AbsoluteFill>

      {/* Part B: Golden Dawn Mountains & Radiating Flock of 60+ Origami Songbirds */}
      {dawnOp > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: dawnOp,
            background: "linear-gradient(180deg, #9C5332 0%, #D98E4C 48%, #F4CE8B 100%)",
          }}
        >
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <RetroScanlineOrb cx={960} cy={470} r={240} variant="dawn" glowIntensity={0.62} idSuffix="s11sun" />

            {/* Layered warm dawn mountain ridges & silhouettes */}
            <path d="M 0 820 L 280 650 L 580 790 L 940 620 L 1300 770 L 1660 640 L 1920 780 L 1920 1080 L 0 1080 Z" fill="#6F3728" opacity={0.78} />
            <path d="M 0 900 L 360 760 L 740 880 L 1160 740 L 1540 870 L 1920 790 L 1920 1080 L 0 1080 Z" fill="#3B1E1D" opacity={0.92} />

            {/* Radiating spiral flock of 56 tiny origami songbirds blooming outward from center sun */}
            {Array.from({ length: 56 }).map((_, i) => {
              const ang = (i / 56) * Math.PI * 2 + (i % 3) * 0.14;
              const baseDist = 140 + (i % 6) * 85;
              const dist = baseDist + Math.max(0, local - 70) * (3.6 + (i % 4) * 0.9);
              const bx = 960 + Math.cos(ang) * dist * 1.45;
              const by = 480 + Math.sin(ang) * dist * 0.88;
              const sc = 0.22 + (i % 4) * 0.08;
              const c = i % 3 === 0 ? P.cinnabar : i % 3 === 1 ? P.ivory : P.goldBright;
              return (
                <OrigamiSongbird
                  key={i}
                  x={bx}
                  y={by}
                  scale={sc}
                  rotation={(ang * 180) / Math.PI}
                  flapPhase={local * 0.36 + i * 0.9}
                  primary={c}
                  light={c}
                  dark={P.cinnabarDark}
                />
              );
            })}

            {/* Hero Vermilion Origami Songbird soaring front and center */}
            <OrigamiSongbird
              x={960 + Math.sin(local * 0.06) * 24}
              y={475 + Math.cos(local * 0.08) * 14}
              scale={2.1}
              rotation={-6}
              flapPhase={local * 0.34}
              trail
            />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** SHOT 12 (1985..2164): 电影级极简落版（古铜光环 + MELO 徽标 + 宋体落版，全网零限流词） */
const Shot12EndCard: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - 1985);
  const { fps } = useVideoConfig();
  const enter = spring({ frame: local, fps, config: { damping: 20, stiffness: 80 } });
  const ringRot = local * 0.4;
  const fadeOut = interpolate(local, [152, 179], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 44%, #183648 0%, #091620 76%)`,
        opacity: fadeOut,
      }}
    >
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(960, 480) rotate(${ringRot})`} opacity={enter * 0.48}>
          <circle cx={0} cy={0} r={340} fill="none" stroke={P.gold} strokeWidth={1.4} strokeDasharray="12 10" />
          <circle cx={0} cy={0} r={396} fill="none" stroke={P.mutedTeal} strokeWidth={1.2} />
          <circle cx={340} cy={0} r={6} fill={P.cinnabarLight} />
          <circle cx={-340} cy={0} r={5} fill={P.goldBright} />
        </g>
        {/* Origami Songbird gliding gently in upper-right clear space, never crossing title text */}
        <OrigamiSongbird
          x={1330 + Math.sin(local * 0.04) * 18}
          y={290 + Math.cos(local * 0.05) * 12}
          scale={0.92}
          rotation={-12}
          flapPhase={local * 0.28}
          trail
        />
      </svg>

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          paddingBottom: 60,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
        }}
      >
        <Img
          src={staticFile("brand/logo-melo.png")}
          style={{
            width: 104,
            height: 104,
            borderRadius: 24,
            boxShadow: "0 14px 44px rgba(0,0,0,0.52)",
          }}
        />
        <div
          style={{
            fontFamily: ORIGAMI_SERIF,
            fontSize: 66,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: P.ivory,
            textShadow: "0 8px 30px rgba(0,0,0,0.65)",
          }}
        >
          把你的生活，翻译成音乐
        </div>
        <div
          style={{
            width: 260,
            height: 1.5,
            background: `linear-gradient(90deg, transparent, ${P.gold}, transparent)`,
          }}
        />
        <div
          style={{
            fontFamily: ORIGAMI_SANS,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "0.18em",
            color: P.goldBright,
          }}
        >
          MELO 音乐 · 每日免费体验
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 主成片导演组件（16:9 宽银幕 1920×1080 @ 24fps） */
export const Orig05AOrigamiSong: React.FC<Orig05AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const total = episode.totalFrames || 2164;

  // Determine when we're on the light parchment scene (Shot 8A: 1093..1260) so subtitle switches to crisp ink!
  const isParchment = frame >= 1093 && frame < 1260;
  // Hide narration subtitle during pure MELO real song chorus spotlight (1545..1821)
  const isSpotlight = frame >= 1545 && frame < 1821;

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight, overflow: "hidden" }}>
      {/* ==================== AUDIO LAYER 1: BESPOKE CINEMA PIANO UNDERSCORE (ACT 1–3) ==================== */}
      <Sequence from={0} durationInFrames={1560}>
        <Audio
          src={staticFile("bgm/05a_origami_cinema_piano_v1.m4a")}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 28], [0, 0.28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [1500, 1556], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            // Gentle lift in brief emotional pauses (after laptop closes & after particle burst)
            const pauseLift =
              f >= 325 && f <= 375
                ? 1.18
                : f >= 680 && f <= 725
                  ? 1.22
                  : 1.0;
            return fadeIn * fadeOut * pauseLift;
          }}
        />
      </Sequence>

      {/* ==================== AUDIO LAYER 2: 100% LIVE-GENERATED MELO REAL SONG (SPOTLIGHT + OUTRO) ==================== */}
      <Sequence from={1542} durationInFrames={Math.max(120, total - 1542)}>
        <Audio
          src={staticFile("music/melo-custom/night_breeze.m4a")}
          startFrom={Math.round(218.95 * 24)}
          volume={(f) => {
            // Starts 100% clean on "合上屏幕，刚好晚风路过" (zero bridge tail bleed!)
            if (f < 10) return interpolate(f, [0, 10], [0, 0.92]);
            if (f < 268) return 0.92; // Full uninterrupted MELO real chorus bloom!
            if (f < 292) return interpolate(f, [268, 292], [0.92, 0.15]); // Clean deep duck so narrator vocal stays crystal clear
            const remain = total - 1542;
            if (f > remain - 66 && f <= remain - 22) {
              return interpolate(f, [remain - 66, remain - 48], [0.15, 0.42], { extrapolateRight: "clamp" });
            }
            if (f > remain - 22) return interpolate(f, [remain - 22, remain], [0.42, 0], { extrapolateRight: "clamp" });
            return 0.15;
          }}
        />
      </Sequence>

      {/* ==================== AUDIO LAYER 3: 11 CALM CONVERSATIONAL MALE VOICE CUES ==================== */}
      {episode.cues.map((cue) =>
        cue.audioFile ? (
          <Sequence key={cue.id} from={cue.startFrame ?? 0} durationInFrames={(cue.speakingFrames ?? 120) + 12}>
            <Audio src={staticFile(cue.audioFile)} volume={0.98} />
          </Sequence>
        ) : null,
      )}

      {/* ==================== AUDIO LAYER 4: RESTRAINED TACTILE FOLEY MICRO-SFX ==================== */}
      <Sequence from={16} durationInFrames={24}><Audio src={staticFile("sfx/pan.wav")} volume={0.14} /></Sequence>
      <Sequence from={142} durationInFrames={24}><Audio src={staticFile("sfx/sketch.wav")} volume={0.18} /></Sequence>
      <Sequence from={312} durationInFrames={36}><Audio src={staticFile("sfx/sub_drop.wav")} volume={0.22} /></Sequence>
      <Sequence from={422} durationInFrames={24}><Audio src={staticFile("sfx/marker.wav")} volume={0.16} /></Sequence>
      <Sequence from={650} durationInFrames={36}><Audio src={staticFile("sfx/sub_drop.wav")} volume={0.18} /></Sequence>
      <Sequence from={658} durationInFrames={36}><Audio src={staticFile("sfx/sparkle.wav")} volume={0.14} /></Sequence>
      <Sequence from={742} durationInFrames={24}><Audio src={staticFile("sfx/paper.wav")} volume={0.16} /></Sequence>
      <Sequence from={1116} durationInFrames={24}><Audio src={staticFile("sfx/sketch.wav")} volume={0.18} /></Sequence>
      <Sequence from={1346} durationInFrames={30}><Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.26} /></Sequence>
      <Sequence from={1452} durationInFrames={16}><Audio src={staticFile("sfx/click.wav")} volume={0.28} /></Sequence>
      <Sequence from={1560} durationInFrames={42}><Audio src={staticFile("sfx/sparkle.wav")} volume={0.16} /></Sequence>

      {/* ==================== VISUAL LAYER: 13 BESPOKE GEOMETRIC PAPER-CINEMA BEATS ==================== */}
      <SceneLayer start={0} end={128} fadeIn={0} fadeOut={12}><Shot01MidnightTrain frame={frame} /></SceneLayer>
      <SceneLayer start={128} end={277} fadeIn={12} fadeOut={12}><Shot02FactoryECG frame={frame} /></SceneLayer>
      <SceneLayer start={277} end={419} fadeIn={12} fadeOut={10}><Shot03LaptopAndFeed frame={frame} /></SceneLayer>
      <SceneLayer start={419} end={591} fadeIn={10} fadeOut={12}><Shot04RewindMaze frame={frame} /></SceneLayer>
      <SceneLayer start={591} end={729} fadeIn={12} fadeOut={12}><Shot05ParticleSphere frame={frame} /></SceneLayer>
      <SceneLayer start={729} end={883} fadeIn={12} fadeOut={12}><Shot06SerifManifesto frame={frame} /></SceneLayer>
      <SceneLayer start={883} end={1093} fadeIn={12} fadeOut={12}><Shot07ArchAndStreams frame={frame} /></SceneLayer>
      <SceneLayer start={1093} end={1260} fadeIn={12} fadeOut={12}><Shot08AConversationalCraft frame={frame} /></SceneLayer>
      <SceneLayer start={1260} end={1428} fadeIn={12} fadeOut={12}><Shot08BTwelveStemsAndSeal frame={frame} /></SceneLayer>
      <SceneLayer start={1428} end={1545} fadeIn={12} fadeOut={10}><Shot09SwitchAndVinyl frame={frame} /></SceneLayer>
      <SceneLayer start={1545} end={1821} fadeIn={10} fadeOut={14}><Shot10MeloChorusBloom frame={frame} /></SceneLayer>
      <SceneLayer start={1821} end={1985} fadeIn={14} fadeOut={14}><Shot11LighthouseToFlock frame={frame} /></SceneLayer>
      <SceneLayer start={1985} end={total} fadeIn={14} fadeOut={0}><Shot12EndCard frame={frame} /></SceneLayer>

      {/* ==================== GLOBAL MUSEUM COTTON PAPER TEXTURE + SOFT VIGNETTE ==================== */}
      <ArchivalPaperGrade grainOpacity={isParchment ? 0.12 : 0.18} vignetteOpacity={isParchment ? 0.24 : 0.42} dustCount={22} />

      {/* ==================== UNDERSTATED CINEMA BOTTOM SUBTITLE ==================== */}
      <CinemaBottomSubtitle cues={episode.cues} frame={frame} hide={isSpotlight} darkText={isParchment} />
    </AbsoluteFill>
  );
};

/**
 * 05A 专属 4 尺寸防限流复古纸艺电影海报封面
 * 严守铁律二：零后台元数据泄漏（无“几何风/拆解/实测/年月”）、零多此一举胶囊印章、零绝对化禁词、零价格/引流词！
 */
export const Orig05ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is16x9 = ratio === "16:9";
  const W = is16x9 ? 1920 : is9x16 ? 1080 : ratio === "3:4" ? 1080 : 1440;
  const H = is16x9 ? 1080 : is9x16 ? 1920 : ratio === "3:4" ? 1440 : 1080;

  const orbX = isVertical ? W * 0.5 : W * 0.76;
  const orbY = is9x16 ? H * 0.34 : isVertical ? H * 0.36 : H * 0.44;
  const orbR = isVertical ? 220 : is16x9 ? 245 : 200;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #091924 0%, #133042 54%, #1E4454 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Pure crisp geometric cinema artwork */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {/* Starfield */}
        {Array.from({ length: 42 }).map((_, i) => (
          <circle
            key={i}
            cx={pseudo(i + 5) * W}
            cy={pseudo(i + 47) * H * 0.65}
            r={1.4 + (i % 3) * 0.8}
            fill={P.goldBright}
            opacity={0.45}
          />
        ))}

        {/* Iconic glowing sunset blinds disc */}
        <RetroScanlineOrb cx={orbX} cy={orbY} r={orbR} variant="sunset" glowIntensity={0.56} idSuffix={`cov_${ratio}`} />

        {/* Layered silhouetted skyline */}
        {Array.from({ length: isVertical ? 14 : 22 }).map((_, i) => {
          const bw = 64 + Math.floor(pseudo(i * 11 + 3) * 58);
          const bh = (isVertical ? 260 : 190) + Math.floor(pseudo(i * 17 + 7) * 240);
          const bx = (i * (W / (isVertical ? 12 : 20))) - 20;
          const baseY = is9x16 ? H * 0.78 : isVertical ? H * 0.8 : H * 0.82;
          return (
            <g key={i}>
              <rect x={bx} y={baseY - bh} width={bw} height={bh + 420} fill="#091A25" stroke="#1C4254" strokeWidth={1.2} />
              {[0, 1, 2, 3, 4].map((r) =>
                [0, 1].map((c) =>
                  pseudo(i * 53 + r * 7 + c) > 0.62 ? (
                    <rect
                      key={`${r}-${c}`}
                      x={bx + 12 + c * 22}
                      y={baseY - bh + 22 + r * 30}
                      width={11}
                      height={14}
                      fill={P.goldBright}
                      opacity={0.62}
                    />
                  ) : null,
                ),
              )}
            </g>
          );
        })}

        {/* Elevated bridge & warm commuter train band */}
        {(() => {
          const ty = is9x16 ? H * 0.74 : isVertical ? H * 0.76 : H * 0.78;
          return (
            <g>
              <rect x={0} y={ty + 42} width={W} height={10} fill={P.goldMuted} />
              <rect x={0} y={ty + 52} width={W} height={H - ty} fill="#07131C" />
              <rect x={isVertical ? 60 : W * 0.36} y={ty} width={W} height={42} rx={4} fill="#DFD4BE" />
              <rect x={isVertical ? 60 : W * 0.36} y={ty + 30} width={W} height={5} fill={P.cinnabar} />
              {Array.from({ length: 18 }).map((_, w) => (
                <rect
                  key={w}
                  x={(isVertical ? 84 : W * 0.38) + w * 56}
                  y={ty + 8}
                  width={36}
                  height={18}
                  rx={3}
                  fill="#FBE2A8"
                />
              ))}
            </g>
          );
        })()}

        {/* Hero Vermilion Origami Songbird soaring across the golden sun */}
        <OrigamiSongbird
          x={isVertical ? W * 0.52 : W * 0.75}
          y={isVertical ? orbY + 12 : orbY - 12}
          scale={isVertical ? 2.45 : is16x9 ? 2.65 : 2.25}
          rotation={-10}
          flapPhase={0.95}
          trail
        />
      </svg>

      {/* Directional dark gradient wash ensuring razor-sharp typography legibility */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isVertical
            ? "linear-gradient(180deg, rgba(8,19,28,0.12) 0%, rgba(8,19,28,0.08) 42%, rgba(8,19,28,0.88) 72%, rgba(7,16,24,0.96) 100%)"
            : "linear-gradient(90deg, rgba(8,19,28,0.92) 0%, rgba(8,19,28,0.68) 46%, rgba(8,19,28,0.08) 76%)",
        }}
      />

      {/* Archival cotton paper grain on cover too */}
      <Img
        src={staticFile("art/orig05a_paper_grain.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.16,
          mixBlendMode: "soft-light",
        }}
      />

      {/* Pure Editorial Hook Headline — ZERO capsules, ZERO metadata, safe-zone compliant */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: is9x16
            ? "0 76px 390px"
            : isVertical
              ? "0 76px 130px"
              : is16x9
                ? "0 112px"
                : "0 84px",
          display: "flex",
          flexDirection: "column",
          justifyContent: isVertical ? "flex-end" : "center",
          alignItems: "flex-start",
          gap: 24,
        }}
      >
        <div
          style={{
            width: 84,
            height: 4,
            backgroundColor: P.cinnabar,
          }}
        />
        <div
          style={{
            fontFamily: ORIGAMI_SERIF,
            fontSize: isVertical ? 66 : is16x9 ? 82 : 66,
            fontWeight: 800,
            lineHeight: 1.24,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            color: P.ivory,
            textShadow: "0 8px 34px rgba(0,0,0,0.75)",
          }}
        >
          AI 几秒就能写完一首歌
          <br />
          <span style={{ color: P.goldBright }}>普通人为什么更该自己写？</span>
        </div>
        <div
          style={{
            fontFamily: ORIGAMI_SANS,
            fontSize: isVertical ? 32 : 34,
            fontWeight: 500,
            letterSpacing: "0.06em",
            color: "rgba(250, 243, 228, 0.9)",
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
          }}
        >
          用 MELO 音乐，把深夜心事唱成歌
        </div>
      </div>
    </AbsoluteFill>
  );
};
