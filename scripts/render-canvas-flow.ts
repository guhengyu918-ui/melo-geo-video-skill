/**
 * 形态 1（无限白板运镜流 Canvas-Flow v2）渲染器
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { CanvasFlowEpisode } from "../studio/src/examples/CanvasFlowExample.tsx";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function main() {
  const epArg = process.argv[2] || "episodes/canvas-flow-a.json";
  const skipVertical = process.argv.includes("--skip-vertical");
  const episode = JSON.parse(readFileSync(resolve(process.cwd(), epArg), "utf8")) as CanvasFlowEpisode;

  const outDir = resolve(process.cwd(), "outputs", episode.id);
  mkdirSync(outDir, { recursive: true });

  console.log("🎬 打包 Canvas-Flow v2 无限画布引擎...");
  const serveUrl = await bundle({
    entryPoint: resolve(process.cwd(), "studio/src/index.ts"),
    publicDir: resolve(process.cwd(), "studio/public"),
  });
  const browserExecutable = existsSync(CHROME) ? CHROME : undefined;

  const props = { episode };

  // 16:9 Horizontal
  const comp16 = await selectComposition({ serveUrl, id: "CanvasFlow-16x9", inputProps: props, browserExecutable });
  const out16 = join(outDir, "canvas_flow_16x9.mp4");
  console.log(`🎥 渲染 16:9 无限画布 (${comp16.width}x${comp16.height}, ${(comp16.durationInFrames / comp16.fps).toFixed(1)}s)...`);
  let p16 = -1;
  await renderMedia({
    composition: comp16,
    serveUrl,
    codec: "h264",
    outputLocation: out16,
    inputProps: props,
    browserExecutable,
    crf: 20,
    imageFormat: "jpeg",
    jpegQuality: 92,
    pixelFormat: "yuv420p",
    concurrency: 6,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 4) * 25;
      if (pct > p16) {
        p16 = pct;
        console.log(`  [16:9] ${pct}%`);
      }
    },
  });
  console.log(`  ✅ 已生成: ${out16}`);

  if (!skipVertical) {
    const comp9 = await selectComposition({ serveUrl, id: "CanvasFlow-9x16", inputProps: props, browserExecutable });
    const out9 = join(outDir, "canvas_flow_9x16.mp4");
    console.log(`📱 渲染 9:16 无限画布 (${comp9.width}x${comp9.height})...`);
    let p9 = -1;
    await renderMedia({
      composition: comp9,
      serveUrl,
      codec: "h264",
      outputLocation: out9,
      inputProps: props,
      browserExecutable,
      crf: 21,
      imageFormat: "jpeg",
      jpegQuality: 92,
      pixelFormat: "yuv420p",
      concurrency: 6,
      onProgress: ({ progress }) => {
        const pct = Math.floor(progress * 4) * 25;
        if (pct > p9) {
          p9 = pct;
          console.log(`  [9:16] ${pct}%`);
        }
      },
    });
    console.log(`  ✅ 已生成: ${out9}`);
  }
}

main().catch((e) => {
  console.error("❌ 渲染失败:", e);
  process.exit(1);
});
