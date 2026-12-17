/**
 * 通用每期独立原创导演渲染器（支持任意注册在 Root.tsx 的原创视频 Composition + 配套独立封面 Still）
 * 用法：
 *   npx tsx scripts/render-director.ts \
 *     --comp=Orig02Canvas \
 *     --manifest=episodes/orig-02.json \
 *     --out=outputs/orig-02/video.mp4 \
 *     --covers=Orig02Cover-16x9:cover_16x9.png,Orig02Cover-9x16:cover_9x16.png,Orig02Cover-3x4:cover_3x4.png,Orig02Cover-4x3:cover_4x3.png
 *   可选 --covers-only（8秒仅重渲染封面）
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

function getArg(name: string): string {
  const prefix = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : "";
}

function fmtSrt(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(r).padStart(3, "0")}`;
}

async function main() {
  const compId = getArg("comp");
  const manifestRel = getArg("manifest");
  const outRel = getArg("out");
  const coversSpec = getArg("covers");
  const coversOnly = process.argv.includes("--covers-only");

  if (!outRel || (!coversOnly && !compId)) {
    console.error("用法: npx tsx scripts/render-director.ts --comp=<id> --manifest=<json> --out=<mp4> [--covers=Id:file.png,...] [--covers-only]");
    process.exit(1);
  }

  const outPath = resolve(process.cwd(), outRel);
  const outDir = dirname(outPath);
  const coversDir = join(outDir, "covers");
  mkdirSync(outDir, { recursive: true });
  if (coversSpec) mkdirSync(coversDir, { recursive: true });

  const episode = manifestRel ? JSON.parse(readFileSync(resolve(process.cwd(), manifestRel), "utf8")) : undefined;
  const inputProps = episode ? { episode } : {};

  const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const browserOpt = existsSync(chromePath) ? { browserExecutable: chromePath } : {};

  console.log(`📦 打包 Remotion 工程 [${compId || "covers-only"}]...`);
  const serveUrl = await bundle({
    entryPoint: resolve(process.cwd(), "studio/src/index.ts"),
    publicDir: resolve(process.cwd(), "studio/public"),
  });

  if (!coversOnly && compId) {
    // Auto-export .srt if manifest contains explicit srtEntries, cues (startSec + durationSec), or H3 split clips
    if (Array.isArray(episode?.srtEntries) && episode.srtEntries.length > 0) {
      const srtPath = outPath.replace(/\.mp4$/i, ".srt");
      const lines = episode.srtEntries
        .map((c: { startSec: number; endSec: number; text: string }, i: number) => {
          return `${i + 1}\n${fmtSrt(c.startSec)} --> ${fmtSrt(c.endSec)}\n${c.text || ""}\n`;
        })
        .join("\n");
      writeFileSync(srtPath, lines, "utf8");
      console.log(`📝 外挂字幕 (精确混排): ${srtPath}`);
    } else if (Array.isArray(episode?.cues) && episode.cues.length > 0) {
      const srtPath = outPath.replace(/\.mp4$/i, ".srt");
      const lines = episode.cues
        .map((c: { startSec?: number; durationSec?: number; text?: string }, i: number) => {
          const st = c.startSec ?? 0;
          const dur = c.durationSec ?? 3;
          return `${i + 1}\n${fmtSrt(st)} --> ${fmtSrt(st + dur)}\n${c.text || ""}\n`;
        })
        .join("\n");
      writeFileSync(srtPath, lines, "utf8");
      console.log(`📝 外挂字幕: ${srtPath}`);
    } else if (Array.isArray(episode?.clips) && episode.clips.length > 0) {
      const srtPath = outPath.replace(/\.mp4$/i, ".srt");
      const bridgeSec = typeof episode.bridgeSec === "number" ? episode.bridgeSec : 4.6;
      let cursor = 0;
      let idx = 1;
      const blocks: string[] = [];
      episode.clips.forEach(
        (
          clip: {
            actualDurationSec?: number;
            duration?: number;
            spokenLine?: string;
            subtitles?: Array<{ startRatio: number; endRatio: number; text: string }>;
          },
          ci: number,
        ) => {
          if (ci === 3) cursor += bridgeSec;
          const dur = clip.actualDurationSec ?? clip.duration ?? 6;
          if (Array.isArray(clip.subtitles) && clip.subtitles.length > 0) {
            for (const sub of clip.subtitles) {
              const st = cursor + dur * sub.startRatio;
              const ed = cursor + dur * sub.endRatio;
              blocks.push(`${idx++}\n${fmtSrt(st)} --> ${fmtSrt(ed)}\n${sub.text}\n`);
            }
          } else if (clip.spokenLine) {
            blocks.push(`${idx++}\n${fmtSrt(cursor)} --> ${fmtSrt(cursor + dur)}\n${clip.spokenLine}\n`);
          }
          cursor += dur;
        },
      );
      writeFileSync(srtPath, blocks.join("\n"), "utf8");
      console.log(`📝 外挂字幕 (H3 分屏): ${srtPath}`);
    }

    const comp = await selectComposition({
      serveUrl,
      id: compId,
      inputProps,
      ...browserOpt,
    });

    console.log(
      `🎬 渲染原创成片 [${compId}] (${comp.width}×${comp.height} @ ${comp.fps}fps, ${(comp.durationInFrames / comp.fps).toFixed(1)}s)...`,
    );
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
      inputProps,
      ...browserOpt,
      onProgress: ({ progress }) => {
        const pct = Math.round(progress * 100);
        if (pct % 20 === 0) process.stdout.write(`  [${compId}] ${pct}%\r`);
      },
    });
    console.log(`\n✅ 成片完成: ${outPath}`);
  }

  if (coversSpec) {
    console.log("🖼️ 渲染本期专属原创配套封面...");
    for (const pair of coversSpec.split(",").filter(Boolean)) {
      const [stillId, fileName] = pair.split(":");
      if (!stillId || !fileName) continue;
      const comp = await selectComposition({
        serveUrl,
        id: stillId,
        inputProps,
        ...browserOpt,
      });
      const coverOut = join(coversDir, fileName);
      await renderStill({
        composition: comp,
        serveUrl,
        output: coverOut,
        imageFormat: "png",
        inputProps,
        ...browserOpt,
      });
      console.log(`  ✅ [${stillId}] -> ${coverOut}`);
    }
  }
}

main().catch((err) => {
  console.error("❌ render-director 失败:", err);
  process.exit(1);
});
