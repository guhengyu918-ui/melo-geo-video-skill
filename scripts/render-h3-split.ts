/**
 * 渲染 9:16 真人出镜上下分屏旗舰片（H3SplitPop-9x16）
 * + 自动生成精确对齐 .srt 字幕
 * + 强制同步渲染同视觉系 4 尺寸高点击配套封面（16:9 / 9:16 / 3:4 / 4:3）
 *
 * 用法：
 *   npx tsx scripts/render-h3-split.ts episodes/h3-split-suno61.json [out.mp4] [--covers-only]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { computeH3Timeline, type H3SplitEpisode } from "../studio/src/examples/H3SplitPopExample.tsx";
import { DEFAULT_POP_COVER, type PopCoverSpec } from "../studio/src/scenes/PopHumanCover.tsx";
import type { CoverRatio } from "../studio/src/scenes/CoverCard.tsx";

interface H3EpisodeWithCover extends H3SplitEpisode {
  cover?: Partial<PopCoverSpec>;
}

const COVER_SPECS: Array<{ id: string; ratio: CoverRatio; file: string; label: string }> = [
  { id: "PopCover-16x9", ratio: "16:9", file: "cover_16x9.png", label: "B站 / YouTube / 西瓜 (1920×1080)" },
  { id: "PopCover-9x16", ratio: "9:16", file: "cover_9x16.png", label: "抖音 / 视频号 / Shorts (1080×1920)" },
  { id: "PopCover-3x4", ratio: "3:4", file: "cover_3x4.png", label: "小红书首图 (1080×1440)" },
  { id: "PopCover-4x3", ratio: "4:3", file: "cover_4x3.png", label: "公众号 / 知乎 / 信息流 (1440×1080)" },
];

function fmtSrt(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(r).padStart(3, "0")}`;
}

async function main() {
  const args = process.argv.slice(2);
  const coversOnly = args.includes("--covers-only");
  const pos = args.filter((a) => !a.startsWith("--"));

  const manifestPath = resolve(process.cwd(), pos[0] || "episodes/h3-split-suno61.json");
  const outPath = resolve(process.cwd(), pos[1] || "outputs/h3-split-suno61/h3_split_suno61_9x16.mp4");
  const outDir = dirname(outPath);
  const coversDir = join(outDir, "covers");
  mkdirSync(coversDir, { recursive: true });

  const episode = JSON.parse(readFileSync(manifestPath, "utf8")) as H3EpisodeWithCover;
  const fps = 24;
  const tl = computeH3Timeline(episode, fps);
  const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const browserOpt = existsSync(chromePath) ? { browserExecutable: chromePath } : {};

  console.log("📦 打包 Remotion 工程 [H3SplitPop-9x16 + 4尺寸配套封面]...");
  const serveUrl = await bundle({
    entryPoint: resolve(process.cwd(), "studio/src/index.ts"),
    publicDir: resolve(process.cwd(), "studio/public"),
  });

  if (!coversOnly) {
    const srtEntries = [
      { start: tl.f0 / fps, end: (tl.f0 + tl.len0) / fps, text: episode.clips[0]?.spokenLine || "" },
      { start: tl.f1 / fps, end: (tl.f1 + tl.len1) / fps, text: episode.clips[1]?.spokenLine || "" },
      { start: tl.f2 / fps, end: (tl.f2 + tl.len2) / fps, text: episode.clips[2]?.spokenLine || "" },
      { start: tl.f3 / fps, end: (tl.f3 + tl.len3) / fps, text: episode.clips[3]?.spokenLine || "" },
    ];
    const srtPath = outPath.replace(/\.mp4$/i, ".srt");
    writeFileSync(
      srtPath,
      srtEntries.map((e, i) => `${i + 1}\n${fmtSrt(e.start)} --> ${fmtSrt(e.end)}\n${e.text}\n`).join("\n"),
      "utf8",
    );

    const comp = await selectComposition({
      serveUrl,
      id: "H3SplitPop-9x16",
      inputProps: { episode },
      ...browserOpt,
    });

    console.log(`🎬 渲染 9:16 真人分屏成片 (${comp.width}×${comp.height} @ ${comp.fps}fps, ${(tl.totalFrames / fps).toFixed(1)}s)...`);
    await renderMedia({
      composition: comp,
      serveUrl,
      codec: "h264",
      audioCodec: "aac",
      audioBitrate: "192k",
      imageFormat: "jpeg",
      jpegQuality: 92,
      concurrency: 6,
      outputLocation: outPath,
      inputProps: { episode },
      ...browserOpt,
      onProgress: ({ progress }) => {
        const pct = Math.round(progress * 100);
        if (pct % 20 === 0) process.stdout.write(`  [H3SplitPop-9x16] ${pct}%\r`);
      },
    });

    console.log(`\n✅ 视频成片: ${outPath}`);
    console.log(`📝 外挂字幕: ${srtPath}`);
  }

  // Always render all 4 matched aspect-ratio covers!
  const coverSpec: PopCoverSpec = { ...DEFAULT_POP_COVER, ...(episode.cover || {}) };
  console.log("🖼️ 同步渲染同视觉系 4 尺寸配套封面...");
  for (const spec of COVER_SPECS) {
    const comp = await selectComposition({
      serveUrl,
      id: spec.id,
      inputProps: { cover: coverSpec, ratio: spec.ratio },
      ...browserOpt,
    });
    const coverOut = join(coversDir, spec.file);
    await renderStill({
      composition: comp,
      serveUrl,
      output: coverOut,
      imageFormat: "png",
      inputProps: { cover: coverSpec, ratio: spec.ratio },
      ...browserOpt,
    });
    console.log(`  ✅ [${spec.ratio}] ${coverOut} — ${spec.label}`);
  }
}

main().catch((err) => {
  console.error("❌ 渲染失败:", err);
  process.exit(1);
});
