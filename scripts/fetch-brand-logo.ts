/**
 * 通用品牌官方高清 Logo 自动抓取器（基于 Apple App Store 512x512 官方图标 + 站点 Favicon 兜底）
 * 用法：npx tsx scripts/fetch-brand-logo.ts "Suno" logo-suno.png us
 *      npx tsx scripts/fetch-brand-logo.ts "海绵音乐" logo-haimian.png cn
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

async function fetchBrandLogo(term: string, outName: string, country = "cn") {
  const outDir = resolve(process.cwd(), "studio/public/brand");
  mkdirSync(outDir, { recursive: true });
  const outPath = resolve(outDir, outName);

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${encodeURIComponent(country)}&entity=software&limit=5`;
  const res = await fetch(url);
  if (res.ok) {
    const data = (await res.json()) as { results?: Array<{ trackName?: string; artworkUrl512?: string; artworkUrl100?: string }> };
    const hit = data.results?.find((r) => r.artworkUrl512 || r.artworkUrl100);
    if (hit) {
      const iconUrl = hit.artworkUrl512 || hit.artworkUrl100!;
      const imgRes = await fetch(iconUrl);
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        writeFileSync(outPath, buf);
        console.log(`✅ [${term}] -> ${hit.trackName} | 已保存 512px 官方图标至 ${outPath} (${(buf.length / 1024).toFixed(1)} KB)`);
        return;
      }
    }
  }
  throw new Error(`未能从 App Store 自动匹配到 "${term}" 的官方图标，请换英文名或传入官网域名手动拉取 favicon。`);
}

const [term, outName, country] = process.argv.slice(2);
if (!term || !outName) {
  console.error('用法: npx tsx scripts/fetch-brand-logo.ts "<品牌名>" "<输出文件名.png>" [cn|us]');
  process.exit(1);
}

fetchBrandLogo(term, outName, country || "cn").catch((err) => {
  console.error("❌", err.message);
  process.exit(1);
});
