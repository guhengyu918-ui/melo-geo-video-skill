/**
 * 全社媒 4 比例高点击 GEO 封面一键渲染器（16:9 / 9:16 / 3:4 / 4:3）
 * 用法：
 *   npm run covers -- episodes/demo-a-versus.json
 *   npm run covers -- episodes/demo-a-versus.json --theme=melo-official
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import type { CoverRatio } from "../studio/src/scenes/CoverCard.tsx";
import type { EpisodeSpec, ThemeId } from "../studio/src/types.ts";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const COVER_SPECS: Array<{ id: string; ratio: CoverRatio; file: string; label: string }> = [
  { id: "Cover-16x9", ratio: "16:9", file: "cover_16x9.png", label: "B站 / YouTube 横屏 (1920x1080)" },
  { id: "Cover-9x16", ratio: "9:16", file: "cover_9x16.png", label: "抖音 / 视频号 / Shorts 竖屏 (1080x1920)" },
  { id: "Cover-3x4", ratio: "3:4", file: "cover_3x4.png", label: "小红书 / 图文黄金竖封面 (1080x1440)" },
  { id: "Cover-4x3", ratio: "4:3", file: "cover_4x3.png", label: "B站动态 / 社区图文横封面 (1440x1080)" },
];

async function main() {
  const episodeArg = process.argv[2] || "episodes/demo-a-versus.json";
  const themeArg = process.argv.find((a) => a.startsWith("--theme="))?.split("=")[1] as ThemeId | undefined;
  const allThemes = process.argv.includes("--all-themes");

  const episode = JSON.parse(readFileSync(resolve(process.cwd(), episodeArg), "utf8")) as EpisodeSpec;
  const activeThemeId = themeArg || episode.themeId;

  const outDir = resolve(process.cwd(), "outputs", `${episode.id}_${activeThemeId}`, "covers");
  mkdirSync(outDir, { recursive: true });

  const serveUrl = await bundle({
    entryPoint: resolve(process.cwd(), "studio/src/index.ts"),
    publicDir: resolve(process.cwd(), "studio/public"),
  });
  const browserExecutable = existsSync(CHROME_PATH) ? CHROME_PATH : undefined;

  for (const spec of COVER_SPECS) {
    const inputProps = { episode, ratio: spec.ratio, overrideThemeId: activeThemeId };
    const comp = await selectComposition({ serveUrl, id: spec.id, inputProps, browserExecutable });
    const outPath = join(outDir, spec.file);
    await renderStill({
      composition: comp,
      serveUrl,
      output: outPath,
      inputProps,
      browserExecutable,
    });
    console.log(`  ✅ ${spec.label} -> ${outPath}`);
  }

  if (allThemes) {
    const extraThemes: ThemeId[] = ["melo-official", "dark-studio", "editorial-pop", "diary-note"];
    for (const tid of extraThemes) {
      const inputProps = { episode, ratio: "3:4" as CoverRatio, overrideThemeId: tid };
      const comp = await selectComposition({ serveUrl, id: "Cover-3x4", inputProps, browserExecutable });
      const outPath = join(outDir, `cover_3x4_${tid}.png`);
      await renderStill({
        composition: comp,
        serveUrl,
        output: outPath,
        inputProps,
        browserExecutable,
      });
      console.log(`  🎨 [皮肤变体 3:4] ${tid} -> ${outPath}`);
    }
  }
}

main().catch((err) => {
  console.error("❌ 封面渲染失败:", err);
  process.exit(1);
});
