/**
 * Nano Banana 2.1 先定妆 + macOS Vision 发丝抠图 + Seed-TTS 3.0 纯干声参考 + 免费 MiniMax H3 (h3-normal) 分段生成真人口播
 * 全自动闭环加固版：
 *   - 自动完成首帧生图 (nano-banana-2.1) + macOS Vision 透明抠图 (presenter_cutout.png)
 *   - 自动完成纯干声参考音生成 (seed-tts-3.0 HTTP, 零背景伴奏)
 *   - 每次提交后立刻把 taskId 写入 JSON，断线重跑自动续查不重复排队
 *   - 支持男/女出镜人 (presenterGender: "male" | "female")
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

interface H3ClipJob {
  id: string;
  duration: number;
  spokenLine: string;
  actionDesc: string;
  taskId?: string;
  localFile?: string;
  remoteUrl?: string;
  actualDurationSec?: number;
  seed?: number;
}

interface H3Manifest {
  id: string;
  aspect: string;
  presenterGender?: "male" | "female";
  presenterPrompt: string;
  presenterLocalFile?: string;
  presenterRemoteUrl?: string;
  presenterCutoutFile?: string;
  voiceSpeaker?: string;
  voiceSpeed?: number;
  voiceInstructions?: string[];
  voiceRefText?: string;
  voiceRefPrompt?: string;
  voiceRefRemoteUrl?: string;
  voiceRefLocalFile?: string;
  clips: H3ClipJob[];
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

async function postJson(path: string, body: unknown, timeoutMs = 45_000) {
  const { baseUrl, apiKey } = getCreds();
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { Authorization: apiKey, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  try {
    const parsed = JSON.parse(text) as {
      status?: number;
      msg?: string;
      data?: { task_id?: string; status?: string; result_url?: string; error_message?: string; metadata?: Record<string, unknown> };
      _httpStatus?: number;
    };
    parsed._httpStatus = res.status;
    return parsed;
  } catch {
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
}

async function pollTaskRobust(taskId: string, label: string, maxWaitMs = 1_500_000): Promise<{ url: string; meta?: Record<string, unknown> }> {
  const deadline = Date.now() + maxWaitMs;
  const t0 = Date.now();
  let consecutiveErr = 0;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const q = await postJson("/api/tools/query_task", { task_id: taskId }, 35_000);
      consecutiveErr = 0;
      const st = q.data?.status;
      if (st === "completed" && q.data?.result_url) {
        const sec = Math.round((Date.now() - t0) / 1000);
        console.log(`  ✅ [${label}] 完成 (${sec}s)`);
        return { url: q.data.result_url, meta: q.data.metadata };
      }
      if (st === "failed") {
        throw new Error(`[${label}] 生成失败: ${q.data?.error_message || q.msg}`);
      }
      const elapsed = Math.round((Date.now() - t0) / 1000);
      if (elapsed % 24 < 4) console.log(`  ⏳ [${label}] 排队/生成中... (${elapsed}s, status=${st || "pending"})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/生成失败/.test(msg)) throw err;
      consecutiveErr++;
      console.warn(`  ⚠️ [${label}] 轮询瞬时抖动 #${consecutiveErr} (${msg.slice(0, 80)})，重试中...`);
      if (consecutiveErr >= 12) throw err;
    }
  }
  throw new Error(`[${label}] 超时`);
}

function probeDuration(filePath: string): number {
  const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath]).toString().trim();
  return Math.round(Number.parseFloat(s) * 1000) / 1000;
}

async function downloadFile(url: string, outPath: string) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
      return;
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

/** macOS 原生 Vision (VNGenerateForegroundInstanceMaskRequest) 1 秒抠出带发丝透明背景 PNG */
function extractCutoutMacVision(inputImg: string, outputPng: string) {
  const swiftSrc = `
import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let inUrl = URL(fileURLWithPath: args[1])
let outUrl = URL(fileURLWithPath: args[2])

guard let ciImage = CIImage(contentsOf: inUrl) else {
  fputs("Cannot load image\\n", stderr)
  exit(1)
}
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: ciImage, options: [:])
try handler.perform([req])
guard let obs = req.results?.first else {
  fputs("No foreground mask found\\n", stderr)
  exit(1)
}
let maskPixelBuffer = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
let maskImage = CIImage(cvPixelBuffer: maskPixelBuffer)
let clearBg = CIImage(color: .clear).cropped(to: ciImage.extent)
let blend = CIFilter(name: "CIBlendWithMask", parameters: [
  kCIInputImageKey: ciImage,
  kCIInputBackgroundImageKey: clearBg,
  kCIInputMaskImageKey: maskImage
])!
guard let outCI = blend.outputImage else { exit(1) }
let ctx = CIContext()
guard let cg = ctx.createCGImage(outCI, from: ciImage.extent) else { exit(1) }
let rep = NSBitmapImageRep(cgImage: cg)
guard let pngData = rep.representation(using: .png, properties: [:]) else { exit(1) }
try pngData.write(to: outUrl)
print("OK")
`;
  const swiftFile = join(tmpdir(), `vision_cutout_${Date.now()}.swift`);
  writeFileSync(swiftFile, swiftSrc, "utf8");
  try {
    execFileSync("swift", [swiftFile, inputImg, outputPng], { stdio: "pipe", timeout: 60_000 });
    console.log(`  ✂️ macOS Vision 发丝抠图完成 -> ${outputPng}`);
  } finally {
    try {
      unlinkSync(swiftFile);
    } catch {}
  }
}

async function ensurePresenterAssets(m: H3Manifest, manifestPath: string, outDir: string) {
  // 1. Keyframe portrait via nano-banana-2.1
  const keyframeRel = `h3/${m.id}/presenter_keyframe.jpg`;
  const keyframeAbs = resolve(process.cwd(), "studio/public", keyframeRel);
  if (!m.presenterRemoteUrl || !existsSync(keyframeAbs)) {
    console.log(`🎨 [Step 1] 使用 nano-banana-2.1 定妆 4:3 出镜人首帧...`);
    const sub = await postJson("/api/tools/image/submit", {
      request_id: `geo_nb_host_${m.id}_${Date.now().toString(36)}`,
      model: "nano-banana-2.1",
      prompt: m.presenterPrompt,
      capability: "gen",
      expectation: { aspect_ratio: m.aspect || "4:3" },
    });
    if (sub.status !== 20000 || !sub.data?.task_id) {
      throw new Error(`首帧定妆提交失败: ${JSON.stringify(sub)}`);
    }
    const url =
      sub.data.status === "completed" && sub.data.result_url
        ? sub.data.result_url
        : (await pollTaskRobust(sub.data.task_id, "NanoBanana-Host", 240_000)).url;
    await downloadFile(url, keyframeAbs);
    m.presenterRemoteUrl = url;
    m.presenterLocalFile = keyframeRel;
    writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");
    console.log(`  🖼️ 首帧已落盘: ${keyframeRel}`);
  }

  // 2. macOS Vision hairline cutout PNG
  const cutoutRel = `h3/${m.id}/presenter_cutout.png`;
  const cutoutAbs = resolve(process.cwd(), "studio/public", cutoutRel);
  if (!existsSync(cutoutAbs)) {
    console.log(`✂️ [Step 1.5] 使用 macOS Vision 提取发丝抠图...`);
    extractCutoutMacVision(keyframeAbs, cutoutAbs);
    m.presenterCutoutFile = cutoutRel;
    writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");
  }

  // 3. Pure dry voice reference via seed-tts-3.0 HTTP (zero BGM!)
  const voiceRel = `h3/${m.id}/voice_ref.mp3`;
  const voiceAbs = resolve(process.cwd(), "studio/public", voiceRel);
  if (!m.voiceRefRemoteUrl || !existsSync(voiceAbs)) {
    const speaker =
      m.voiceSpeaker ||
      (m.presenterGender === "male"
        ? "multi_male_taocheng_v3_uranus_bigtts"
        : "multi_female_vv_v3_uranus_bigtts");
    const promptText =
      m.voiceRefText ||
      "今天跟大家聊一个我最近一直在用的国产写歌工具，不用懂乐理，就像跟朋友聊天一样自然。";
    const instructions = m.voiceInstructions?.length
      ? m.voiceInstructions
      : [
          m.presenterGender === "male"
            ? "Warm, relaxed, crisp young Chinese male creator chatting naturally with a friend in a quiet studio."
            : "Warm, clear, relaxed young Chinese female creator chatting naturally with a friend in a quiet studio.",
        ];
    console.log(`🎙️ [Step 2] 使用 seed-tts-3.0 HTTP 生成 100% 纯干声参考音 (${speaker})...`);
    const sub = await postJson("/api/tools/audio/submit", {
      request_id: `geo_tts3_ref_${m.id}_${Date.now().toString(36)}`,
      model: "seed-tts-3.0",
      prompt: promptText,
      expectation: {
        speaker,
        language_code: "auto",
        format: "mp3",
        sample_rate: 48000,
        bit_rate: 160000,
        speed: m.voiceSpeed ?? 1.04,
        instructions: instructions.slice(0, 4),
      },
    });
    if (sub.status !== 20000 || !sub.data) {
      throw new Error(`纯干声参考提交失败: ${JSON.stringify(sub)}`);
    }
    const url =
      sub.data.result_url ||
      (sub.data.task_id ? (await pollTaskRobust(sub.data.task_id, "SeedTTS3-VoiceRef", 120_000)).url : "");
    if (!url) throw new Error("未获得纯干声公网 URL");
    await downloadFile(url, voiceAbs);
    m.voiceRefRemoteUrl = url;
    m.voiceRefLocalFile = voiceRel;
    writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");
    console.log(`  🔊 纯干声已落盘: ${voiceRel}`);
  }
}

async function main() {
  const manifestPath = resolve(process.cwd(), process.argv.find((a) => a.endsWith(".json")) || "episodes/h3-split-suno61.json");
  const prepOnly = process.argv.includes("--prep-only");
  const m = JSON.parse(readFileSync(manifestPath, "utf8")) as H3Manifest;
  const outDir = resolve(process.cwd(), "studio/public/h3", m.id);
  mkdirSync(outDir, { recursive: true });

  await ensurePresenterAssets(m, manifestPath, outDir);
  if (prepOnly) {
    console.log("\n✅ 仅定妆/抠图/干声准备完毕 (--prep-only)");
    return;
  }

  if (!m.presenterRemoteUrl) throw new Error("缺少公网首帧 URL (presenterRemoteUrl)");

  const isMale = m.presenterGender === "male";
  const pronoun = isMale ? "他" : "她";
  const voiceDesc = isMale
    ? "清爽自然年轻中国男生干声音色，近讲收音干净清晰，语速轻快松弛像跟朋友聊天，无背景音乐。"
    : "清脆温柔年轻中国女生干声音色，近讲收音干净清晰，语速轻快自然像跟朋友聊天，无背景音乐。";

  // Phase 1: Submit all missing clips upfront so the single GPU never idles between tasks!
  for (const clip of m.clips) {
    const rel = `h3/${m.id}/${clip.id}.mp4`;
    const abs = resolve(process.cwd(), "studio/public", rel);
    if (existsSync(abs) && clip.actualDurationSec) {
      console.log(`⏭️ 已完成缓存 ${clip.id} (${clip.actualDurationSec}s)`);
      continue;
    }
    if (clip.taskId) {
      console.log(`🔄 发现断点任务 ${clip.id} (taskId=${clip.taskId})，稍后直接续查`);
      continue;
    }

    const audioHint = m.voiceRefRemoteUrl ? `声音：严格参考<Audio 1>的${voiceDesc}` : `声音：${voiceDesc}`;

    const prompt = [
      `固定机位平视中近景，延续<Picture 1>的人物、衣着与暖光室内书桌场景，自然拍摄一镜到底。`,
      `${clip.actionDesc}${pronoun}直视镜头流畅说话：<d>${clip.spokenLine}</d>`,
      audioHint,
    ].join("\n");

    const expectation: Record<string, unknown> = {
      duration: clip.duration,
      aspect_ratio: m.aspect || "4:3",
    };
    if (m.voiceRefRemoteUrl) {
      expectation.audio_list = [m.voiceRefRemoteUrl];
    }

    console.log(`🎬 [H3 免费单卡] 提交排队 ${clip.id} (${clip.duration}s): "${clip.spokenLine}"`);
    const sub = await postJson("/api/tools/video/submit", {
      request_id: `geo_h3_${m.id}_${clip.id}_${Date.now().toString(36)}`,
      model: "h3-normal",
      prompt,
      image_urls: [m.presenterRemoteUrl],
      expectation,
    });
    if (sub.status !== 20000 || !sub.data?.task_id) {
      throw new Error(`H3 ${clip.id} 提交失败: ${JSON.stringify(sub)}`);
    }
    clip.taskId = sub.data.task_id;
    writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");
    console.log(`  📌 已入队 ${clip.id} -> taskId=${clip.taskId}`);
    await new Promise((r) => setTimeout(r, 1200));
  }

  // Phase 2: Robustly poll & download each clip in order
  for (const clip of m.clips) {
    const rel = `h3/${m.id}/${clip.id}.mp4`;
    const abs = resolve(process.cwd(), "studio/public", rel);
    if (existsSync(abs) && clip.actualDurationSec) continue;
    if (!clip.taskId) continue;

    const done = await pollTaskRobust(clip.taskId, `H3-${clip.id}`, 1_800_000);
    await downloadFile(done.url, abs);
    clip.localFile = rel;
    clip.remoteUrl = done.url;
    clip.actualDurationSec = probeDuration(abs);
    if (typeof done.meta?.seed === "number") clip.seed = done.meta.seed;
    writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");
    console.log(`  🎞️ 已落盘 ${rel} (实测 ${clip.actualDurationSec}s)`);
  }

  console.log("\n🎉 全部 4 段免费 MiniMax H3 真人口播素材生成完毕！");
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
