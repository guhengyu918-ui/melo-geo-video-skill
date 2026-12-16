/**
 * Nano Banana 2.1 先定妆 + Seed-TTS 3.0 干声参考 + 免费 MiniMax H3 (h3-normal) 分段生成真人口播
 * 加固版：
 *   - 每次提交后立刻把 taskId 写入 JSON，断线重跑自动续查不重复排队
 *   - query_task 遇网络瞬时超时 / 5xx / 429 自动退避重试（绝不因为一次抖动丢掉正在跑的视频）
 *   - 先连续提交全部待跑片段进单卡队列，零空窗等待
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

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
  presenterPrompt: string;
  presenterLocalFile?: string;
  presenterRemoteUrl?: string;
  voiceRefPrompt: string;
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
    await new Promise((r) => setTimeout(r, 5000));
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
      if (elapsed % 25 < 5) console.log(`  ⏳ [${label}] 排队/生成中... (${elapsed}s, status=${st || "pending"})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/生成失败/.test(msg)) throw err;
      consecutiveErr++;
      console.warn(`  ⚠️ [${label}] 轮询瞬时抖动 #${consecutiveErr} (${msg.slice(0, 80)})，5秒后重试...`);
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

async function main() {
  const manifestPath = resolve(process.cwd(), process.argv.find((a) => a.endsWith(".json")) || "episodes/h3-split-suno61.json");
  const m = JSON.parse(readFileSync(manifestPath, "utf8")) as H3Manifest;
  const outDir = resolve(process.cwd(), "studio/public/h3", m.id);
  mkdirSync(outDir, { recursive: true });

  if (!m.presenterRemoteUrl) throw new Error("缺少公网首帧 URL (presenterRemoteUrl)");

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

    const audioHint = m.voiceRefRemoteUrl
      ? "声音：严格参考<Audio 1>的清脆温柔年轻中国女生干声音色，近讲收音干净清晰，语速轻快自然像跟朋友聊天，无背景音乐。"
      : "声音：清脆温柔年轻中国女生原声口播，近讲收音干净清晰，语速轻快自然像跟朋友聊天，无背景音乐。";

    const prompt = [
      `从<Picture 1>开始，固定机位平视中近景，室内暖灯光自然拍摄质感，画面一镜到底。`,
      `镜头全程：${clip.actionDesc}她直视镜头，表情松弛自然带着真实聊天的笑意，手部动作自然柔和，流畅利落地对镜头说出：<d>${clip.spokenLine}</d>说完后眼神依然自然看着镜头，微微点头放松呼吸，发丝与衣料有轻微自然动态。`,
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
      request_id: `geo_h3_${clip.id}_${Date.now().toString(36)}`,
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
