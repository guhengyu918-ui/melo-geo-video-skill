/**
 * Seed-TTS 3.0 按分镜逐句配音器（复用秒播 litegen 网关）
 * - 每句独立合成 + 哈希缓存，修改某一句无需重做全片
 * - 自动用 ffprobe 测出每句精确毫秒时长并回写 Episode JSON，实现 Remotion 画面与字幕零误差同步
 * - 密钥读取顺序：环境变量 -> 本仓库 .env.local -> 本仓库 .env（绝不打印或提交密钥）
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { getTheme } from "../studio/src/themes/index.ts";
import type { EpisodeSpec, ThemeId } from "../studio/src/types.ts";

function loadEnvMap(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) return {};
  const map: Record<string, string> = {};
  for (const raw of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    map[key] = val;
  }
  return map;
}

function resolveLitegenCreds(): { baseUrl: string; apiKey: string } {
  const localEnv = loadEnvMap(resolve(process.cwd(), ".env"));
  const localOverride = loadEnvMap(resolve(process.cwd(), ".env.local"));
  const baseUrl =
    process.env.LITEGEN_BASE_URL ||
    localOverride.LITEGEN_BASE_URL ||
    localEnv.LITEGEN_BASE_URL ||
    "";
  const apiKey =
    process.env.LITEGEN_API_KEY ||
    localOverride.LITEGEN_API_KEY ||
    localEnv.LITEGEN_API_KEY ||
    "";
  if (!baseUrl || !apiKey) {
    throw new Error("未找到 LITEGEN_BASE_URL 或 LITEGEN_API_KEY，请在本项目 .env 中配置。");
  }
  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}

/** Seed-TTS 3.0 双向流式 WebSocket 合成（48kHz 160kbps MP3） */
async function speakSeedTts3Stream(opts: {
  baseUrl: string;
  apiKey: string;
  speaker: string;
  text: string;
  speed: number;
  instructions: string[];
}): Promise<Buffer> {
  const wsBase = opts.baseUrl.replace(/^http/i, "ws");
  const url = `${wsBase}/api/tools/tts3/streaming/${encodeURIComponent(opts.speaker)}?api_key=${encodeURIComponent(opts.apiKey)}`;

  return new Promise<Buffer>((resolveBuf, reject) => {
    const chunks: Buffer[] = [];
    let settled = false;
    let closeSent = false;
    const ws = new WebSocket(url);
    ws.binaryType = "arraybuffer";

    const closeWs = () => {
      try {
        if (ws.readyState === WebSocket.OPEN && !closeSent) {
          closeSent = true;
          ws.send(JSON.stringify({ event: "close" }));
        }
      } catch {}
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close(1000, "done");
        }
      } catch {}
    };

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      closeWs();
      if (err) reject(err);
      else if (!chunks.length) reject(new Error("Seed-TTS 3.0 未返回音频数据"));
      else resolveBuf(Buffer.concat(chunks));
    };

    const timer = setTimeout(() => finish(new Error("Seed-TTS 3.0 流式合成超时（25s）")), 25_000);

    ws.addEventListener("open", () => {
      const initPayload: Record<string, unknown> = {
        event: "init",
        model_id: "doubao-seed-tts-3.0",
        audio_config: {
          format: "mp3",
          sample_rate: 48000,
          bit_rate: 160000,
          speed: opts.speed,
        },
      };
      if (opts.instructions.length) {
        initPayload.instructions = opts.instructions.slice(0, 4);
      }
      ws.send(JSON.stringify(initPayload));
    });

    ws.addEventListener("message", (ev) => {
      if (settled) return;
      if (typeof ev.data !== "string") {
        const buf = Buffer.from(ev.data as ArrayBuffer);
        if (buf.length) chunks.push(buf);
        return;
      }
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(ev.data) as Record<string, unknown>;
      } catch {
        return;
      }
      const event = String(msg.event || "");
      if (event === "ready") {
        ws.send(JSON.stringify({ event: "text", content: opts.text }));
        ws.send(JSON.stringify({ event: "flush" }));
        closeSent = true;
        ws.send(JSON.stringify({ event: "close" }));
      } else if (event === "audio") {
        const b64 = String(msg.audio || msg.data || msg.chunk || "");
        if (b64) chunks.push(Buffer.from(b64, "base64"));
      } else if (event === "final") {
        finish();
      } else if (event === "error") {
        finish(new Error(`Seed-TTS 3.0 错误：${String(msg.message || msg.error || msg.msg || "unknown")}`));
      }
    });

    ws.addEventListener("error", () => finish(new Error("Seed-TTS 3.0 WebSocket 连接失败")));
    ws.addEventListener("close", () => {
      if (!settled) {
        if (chunks.length) finish();
        else finish(new Error("Seed-TTS 3.0 连接提前关闭"));
      }
    });
  });
}

/** 兜底：HTTP 提交 + 轮询（若单句较长导致流式超时时自动切换） */
async function speakSeedTts3Submit(opts: {
  baseUrl: string;
  apiKey: string;
  speaker: string;
  text: string;
  speed: number;
  instructions: string[];
}): Promise<Buffer> {
  const isPreset = /^multi_|_bigtts$/i.test(opts.speaker);
  const res = await fetch(`${opts.baseUrl}/api/tools/audio/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: opts.apiKey,
    },
    body: JSON.stringify({
      request_id: `geo_tts3_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      model: "seed-tts-3.0",
      prompt: opts.text,
      expectation: {
        speaker: opts.speaker,
        language_code: "auto",
        format: "mp3",
        sample_rate: 48000,
        bit_rate: 160000,
        speed: opts.speed,
        ...(!isPreset ? { similarity_boost: true, dialect_boost: true } : {}),
        ...(opts.instructions.length ? { instructions: opts.instructions.slice(0, 4) } : {}),
      },
    }),
  });
  const json = (await res.json()) as { status: number; msg?: string; data?: { task_id?: string; status?: string; result_url?: string } };
  if (json.status !== 20000 || !json.data) {
    throw new Error(`Seed-TTS 3.0 HTTP 提交失败：${json.msg || json.status}`);
  }
  let audioUrl = json.data.result_url;
  const taskId = json.data.task_id;
  const started = Date.now();
  while (!audioUrl && taskId && Date.now() - started < 45_000) {
    await new Promise((r) => setTimeout(r, 1400));
    const q = await fetch(`${opts.baseUrl}/api/tools/query_task`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: opts.apiKey },
      body: JSON.stringify({ task_id: taskId }),
    });
    const qj = (await q.json()) as { status: number; data?: { status?: string; result_url?: string } };
    if (qj.data?.status === "completed" && qj.data.result_url) {
      audioUrl = qj.data.result_url;
      break;
    }
    if (qj.data?.status === "failed") {
      throw new Error("Seed-TTS 3.0 异步任务失败");
    }
  }
  if (!audioUrl) throw new Error("Seed-TTS 3.0 等待音频结果超时");
  const dl = await fetch(audioUrl);
  if (!dl.ok) throw new Error(`下载配音音频失败 HTTP ${dl.status}`);
  return Buffer.from(await dl.arrayBuffer());
}

function probeDurationSec(filePath: string): number {
  const out = execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    filePath,
  ]).toString().trim();
  const sec = Number.parseFloat(out);
  if (!Number.isFinite(sec) || sec <= 0) throw new Error(`无法读取音频时长: ${filePath}`);
  return Math.round(sec * 100) / 100;
}

async function main() {
  const episodeArg = process.argv[2] || "episodes/demo-a-versus.json";
  const themeArg = process.argv.find((a) => a.startsWith("--theme="))?.split("=")[1] as ThemeId | undefined;
  const force = process.argv.includes("--force");

  const episodePath = resolve(process.cwd(), episodeArg);
  const episode = JSON.parse(readFileSync(episodePath, "utf8")) as EpisodeSpec;
  const activeTheme = getTheme(themeArg || episode.themeId);
  const creds = resolveLitegenCreds();

  const voiceRelDir = `voice/${episode.id}_${activeTheme.id}`;
  const voiceAbsDir = resolve(process.cwd(), "studio/public", voiceRelDir);
  mkdirSync(voiceAbsDir, { recursive: true });

  console.log(`🎙️ Seed-TTS 3.0 配音启动 | 剧集: ${episode.id} | 主题: ${activeTheme.id} | 音色: ${activeTheme.voice.speaker}`);

  let totalSec = 0;
  for (const beat of episode.beats) {
    const speakText = (beat.ttsText || beat.narration).trim();
    const hash = createHash("sha256")
      .update(JSON.stringify([activeTheme.voice.speaker, activeTheme.voice.speed, activeTheme.voice.instructions, speakText]))
      .digest("hex")
      .slice(0, 10);

    const fileName = `${beat.id}_${hash}.mp3`;
    const absPath = join(voiceAbsDir, fileName);
    const relPath = `${voiceRelDir}/${fileName}`;

    if (!force && existsSync(absPath)) {
      const dur = probeDurationSec(absPath);
      beat.audioFile = relPath;
      beat.durationSec = dur;
      totalSec += dur + (beat.padSec ?? 0.45);
      console.log(`  ♻️  [缓存命中] ${beat.id} (${dur.toFixed(2)}s)`);
      continue;
    }

    let audioBuf: Buffer;
    try {
      audioBuf = await speakSeedTts3Stream({
        baseUrl: creds.baseUrl,
        apiKey: creds.apiKey,
        speaker: activeTheme.voice.speaker,
        text: speakText,
        speed: activeTheme.voice.speed,
        instructions: activeTheme.voice.instructions,
      });
    } catch (streamErr) {
      console.warn(`  ⚠️  ${beat.id} 流式失败(${(streamErr as Error).message})，自动切 HTTP 通道...`);
      audioBuf = await speakSeedTts3Submit({
        baseUrl: creds.baseUrl,
        apiKey: creds.apiKey,
        speaker: activeTheme.voice.speaker,
        text: speakText,
        speed: activeTheme.voice.speed,
        instructions: activeTheme.voice.instructions,
      });
    }

    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, audioBuf);
    const dur = probeDurationSec(absPath);
    beat.audioFile = relPath;
    beat.durationSec = dur;
    totalSec += dur + (beat.padSec ?? 0.45);
    console.log(`  ✅ [已合成] ${beat.id} -> ${fileName} (${dur.toFixed(2)}s, ${(audioBuf.length / 1024).toFixed(0)} KB)`);
  }

  writeFileSync(episodePath, `${JSON.stringify(episode, null, 2)}\n`, "utf8");
  console.log(`\n✨ 全部 ${episode.beats.length} 段配音完成并回写时长！预计成片总时长：${totalSec.toFixed(1)} 秒`);
}

main().catch((err) => {
  console.error("❌ 配音脚本失败:", err);
  process.exit(1);
});
