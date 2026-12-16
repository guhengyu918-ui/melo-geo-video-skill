/**
 * 通用 Nano Banana 2.1 多图生成器（支持任意数量原创插画/道具/分镜图 + 可选 macOS Vision 透明抠图 + 缓存复用）
 * 用法：npx tsx scripts/generate-art.ts episodes/<manifest>.json
 * manifest 格式：{ artworks: [{ file: "art/foo.jpg", prompt: "...", aspect?: "16:9", cutoutFile?: "art/foo_cutout.png" }] }
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

interface ArtworkJob {
  file: string;
  prompt: string;
  aspect?: string;
  cutoutFile?: string;
}

function loadEnvMap(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) return {};
  const map: Record<string, string> = {};
  for (const raw of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    map[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }
  return map;
}

function getCreds() {
  const local = loadEnvMap(resolve(process.cwd(), ".env"));
  const localOverride = loadEnvMap(resolve(process.cwd(), ".env.local"));
  const baseUrl = (
    process.env.LITEGEN_BASE_URL ||
    localOverride.LITEGEN_BASE_URL ||
    local.LITEGEN_BASE_URL ||
    ""
  ).replace(/\/+$/, "");
  const apiKey =
    process.env.LITEGEN_API_KEY || localOverride.LITEGEN_API_KEY || local.LITEGEN_API_KEY || "";
  if (!baseUrl || !apiKey) throw new Error("Missing LITEGEN_BASE_URL or LITEGEN_API_KEY in .env");
  return { baseUrl, apiKey };
}

function extractCutoutMacVision(inputImg: string, outputPng: string) {
  const swiftSrc = `
import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let inUrl = URL(fileURLWithPath: args[1])
let outUrl = URL(fileURLWithPath: args[2])
guard let ciImage = CIImage(contentsOf: inUrl) else { exit(1) }
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: ciImage, options: [:])
try handler.perform([req])
guard let obs = req.results?.first else { exit(1) }
let maskBuf = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
let maskImage = CIImage(cvPixelBuffer: maskBuf)
let clearBg = CIImage(color: .clear).cropped(to: ciImage.extent)
let blend = CIFilter(name: "CIBlendWithMask", parameters: [
  kCIInputImageKey: ciImage,
  kCIInputBackgroundImageKey: clearBg,
  kCIInputMaskImageKey: maskImage
])!
guard let outCI = blend.outputImage, let cg = CIContext().createCGImage(outCI, from: ciImage.extent) else { exit(1) }
let rep = NSBitmapImageRep(cgImage: cg)
guard let pngData = rep.representation(using: .png, properties: [:]) else { exit(1) }
try pngData.write(to: outUrl)
`;
  const tmpSwift = join(tmpdir(), `vision_art_${Date.now()}.swift`);
  writeFileSync(tmpSwift, swiftSrc, "utf8");
  try {
    mkdirSync(dirname(outputPng), { recursive: true });
    execFileSync("swift", [tmpSwift, inputImg, outputPng], { stdio: "inherit", timeout: 60_000 });
  } finally {
    try {
      unlinkSync(tmpSwift);
    } catch {}
  }
}

async function generateOne(job: ArtworkJob, publicDir: string) {
  const outPath = join(publicDir, job.file);
  if (!existsSync(outPath)) {
    mkdirSync(dirname(outPath), { recursive: true });
    const { baseUrl, apiKey } = getCreds();
    const reqId = `geo_art_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    console.log(`🎨 提交原创生图 [${job.aspect || "16:9"}]: ${job.file}`);
    const subRes = await fetch(`${baseUrl}/api/tools/image/submit`, {
      method: "POST",
      headers: { Authorization: apiKey, "content-type": "application/json" },
      body: JSON.stringify({
        request_id: reqId,
        model: "nano-banana-2.1",
        prompt: job.prompt,
        capability: "gen",
        expectation: { aspect_ratio: job.aspect || "16:9" },
      }),
    });
    const sub = (await subRes.json()) as {
      status?: number;
      code?: number;
      msg?: string;
      data?: { task_id: string; status?: string; result_url?: string };
    };
    if (!sub.data?.task_id) {
      throw new Error(`提交生图失败(${job.file}): ${JSON.stringify(sub)}`);
    }

    let url = sub.data.status === "completed" ? sub.data.result_url : undefined;
    const taskId = sub.data.task_id;
    const deadline = Date.now() + 240_000;
    while (!url) {
      await new Promise((r) => setTimeout(r, 3000));
      if (Date.now() > deadline) throw new Error(`生图超时: ${job.file}`);
      const qRes = await fetch(`${baseUrl}/api/tools/query_task`, {
        method: "POST",
        headers: { Authorization: apiKey, "content-type": "application/json" },
        body: JSON.stringify({ task_id: taskId }),
      });
      const q = (await qRes.json()) as {
        data?: { status?: string; result_url?: string; result_urls?: string[]; error_message?: string };
      };
      const st = (q.data?.status || "").toLowerCase();
      if (st === "completed" || st === "succeeded" || st === "success") {
        url = q.data?.result_url || q.data?.result_urls?.[0];
      } else if (st === "failed" || st === "error") {
        throw new Error(`生图失败(${job.file}): ${q.data?.error_message || JSON.stringify(q)}`);
      }
    }

    const imgRes = await fetch(url);
    if (!imgRes.ok) throw new Error(`下载图片失败: ${imgRes.status}`);
    writeFileSync(outPath, Buffer.from(await imgRes.arrayBuffer()));
    console.log(`✅ 原创插画已落盘: ${job.file}`);
  } else {
    console.log(`⏭️ 复用缓存: ${job.file}`);
  }

  if (job.cutoutFile) {
    const cutoutPath = join(publicDir, job.cutoutFile);
    if (!existsSync(cutoutPath)) {
      console.log(`✂️ macOS Vision 发丝抠图 -> ${job.cutoutFile}`);
      extractCutoutMacVision(outPath, cutoutPath);
    }
  }
}

async function main() {
  const manifestPath = process.argv[2];
  if (!manifestPath) {
    console.error("用法: npx tsx scripts/generate-art.ts episodes/<manifest>.json");
    process.exit(1);
  }
  const data = JSON.parse(readFileSync(resolve(process.cwd(), manifestPath), "utf8")) as {
    artworks?: ArtworkJob[];
  };
  if (!data.artworks?.length) {
    console.log("ℹ️ Manifest 中无 artworks 字段，跳过生图。");
    return;
  }
  const publicDir = resolve(process.cwd(), "studio/public");
  await Promise.all(data.artworks.map((job) => generateOne(job, publicDir)));
  console.log("🎉 全部原创视觉素材准备完毕！");
}

main().catch((err) => {
  console.error("❌ generate-art 失败:", err);
  process.exit(1);
});
