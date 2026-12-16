/**
 * 通用多形态 1080p 渲染器（支持 5 大成熟形态一键出片 + 外挂 .srt 字幕）
 * 用法：
 *   npx tsx scripts/render-format.ts <CompositionId> <episodes/xxx.json> <outputs/xxx/video.mp4>
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

function formatSrtTime(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(r).padStart(3, "0")}`;
}

async function main() {
  const compId = process.argv[2];
  const manifestArg = process.argv[3];
  const outArg = process.argv[4];
  if (!compId || !manifestArg || !outArg) {
    console.error("Usage: npx tsx scripts/render-format.ts <CompId> <manifest.json> <out.mp4>");
    process.exit(1);
  }

  const manifestPath = resolve(process.cwd(), manifestArg);
  const outPath = resolve(process.cwd(), outArg);
  mkdirSync(dirname(outPath), { recursive: true });

  const episode = JSON.parse(readFileSync(manifestPath, "utf8")) as {
    id: string;
    fps: number;
    totalDurationSec: number;
    cues: Array<{ id: string; text: string; startSec: number; durationSec: number }>;
  };

  // Write clean .srt subtitle file for YouTube/Bilibili/Douyin GEO indexing
  const srtLines = episode.cues.map((c, idx) => {
    const start = formatSrtTime(c.startSec);
    const end = formatSrtTime(c.startSec + c.durationSec);
    return `${idx + 1}\n${start} --> ${end}\n${c.text}\n`;
  });
  const srtPath = outPath.replace(/\.mp4$/i, ".srt");
  writeFileSync(srtPath, srtLines.join("\n"), "utf8");

  const entryPoint = resolve(process.cwd(), "studio/src/index.ts");
  const publicDir = resolve(process.cwd(), "studio/public");
  const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

  console.log(`📦 打包 Remotion 工程 [${compId}] ...`);
  const serveUrl = await bundle({ entryPoint, publicDir });

  const comp = await selectComposition({
    serveUrl,
    id: compId,
    inputProps: { episode },
    ...(existsSync(chromePath) ? { browserExecutable: chromePath } : {}),
  });

  console.log(`🎬 开始渲染 ${compId} (${comp.width}×${comp.height} @ ${comp.fps}fps, ${episode.totalDurationSec}s)...`);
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
    ...(existsSync(chromePath) ? { browserExecutable: chromePath } : {}),
    onProgress: ({ progress }) => {
      const pct = Math.round(progress * 100);
      if (pct % 20 === 0) process.stdout.write(`  [${compId}] ${pct}%\r`);
    },
  });

  console.log(`\n✅ 渲染完成：${outPath}`);
  console.log(`📝 外挂字幕：${srtPath}`);
}

main().catch((err) => {
  console.error("❌ 渲染失败:", err);
  process.exit(1);
});
