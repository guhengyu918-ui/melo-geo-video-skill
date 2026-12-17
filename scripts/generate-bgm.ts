/**
 * 按期定制纯器乐氛围 BGM 引擎（走 TTAPI Suno 简单模式 make_instrumental: true）
 * 铁律：
 *   - 本脚本只用于生成「视频全程氛围铺底纯器乐 BGM」，绝不可冒充「MELO 真实生成原声」展示曲！
 *   - 每次生成自动拉回 2 个候选版本（v1 / v2），供编导用多模态原生听音择优，并自动记录到 knowledge/bgm-library.json 供同情绪片子复用省额度。
 *
 * 用法：
 *   npx tsx scripts/generate-bgm.ts --list
 *   npx tsx scripts/generate-bgm.ts \
 *     --id=04a_song_rain_guofeng \
 *     --mood="国风,雨夜,宋韵,琵琶,古筝,竹箫,安静铺底" \
 *     --prompt="Sparse atmospheric Song Dynasty Chinese cinema underscore, solo bamboo xiao flute, gentle guzheng harmonics and subtle pipa plucks, soft distant rain ambience, 64 BPM, spacious clean mix leaving midrange clear for narration, purely instrumental, no vocals"
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

interface BgmEntry {
  id: string;
  mood: string[];
  prompt: string;
  model: string;
  v1File: string;
  v2File?: string;
  selectedFile: string;
  durationSec?: number;
  createdAt: string;
}

interface BgmLibrary {
  version: string;
  note: string;
  tracks: BgmEntry[];
}

function getArg(name: string): string {
  const prefix = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : "";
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

function getTtapiCreds() {
  const local = loadEnvMap(resolve(process.cwd(), ".env"));
  const localOverride = loadEnvMap(resolve(process.cwd(), ".env.local"));
  const baseUrl = (
    process.env.TTAPI_BASE_URL ||
    localOverride.TTAPI_BASE_URL ||
    local.TTAPI_BASE_URL ||
    ""
  ).replace(/\/+$/, "");
  const apiKey = process.env.TTAPI_KEY || localOverride.TTAPI_KEY || local.TTAPI_KEY || "";
  if (!baseUrl || !apiKey) {
    throw new Error(
      "缺少 TTAPI_BASE_URL 或 TTAPI_KEY（请在项目根 .env 配置，或改用即梦 dreamina-canvas seed_music_1.0 生成定制纯器乐 BGM）。",
    );
  }
  return { baseUrl, apiKey };
}

function loadLibrary(libPath: string): BgmLibrary {
  if (existsSync(libPath)) {
    return JSON.parse(readFileSync(libPath, "utf8")) as BgmLibrary;
  }
  return {
    version: "1.0",
    note: "定制纯器乐氛围 BGM 缓存库（仅作视频配乐铺底，绝不标注为 MELO 真实原声）",
    tracks: [],
  };
}

function probeDuration(filePath: string): number {
  const s = execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    filePath,
  ])
    .toString()
    .trim();
  return Math.round(Number.parseFloat(s) * 100) / 100;
}

async function downloadFile(url: string, outPath: string) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
      return;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

function normalizeForUnderscore(inputFile: string, outputFile: string) {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      inputFile,
      "-af",
      "loudnorm=I=-18:TP=-1.5:LRA=11",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      outputFile,
    ],
    { stdio: "pipe" },
  );
}

async function main() {
  const libPath = resolve(process.cwd(), "knowledge/bgm-library.json");
  const lib = loadLibrary(libPath);

  if (process.argv.includes("--list")) {
    console.log(`🎼 本地定制氛围纯器乐缓存库 (${lib.tracks.length} 首):`);
    for (const t of lib.tracks) {
      console.log(`  - [${t.id}] (${t.durationSec ?? "?"}s) mood=[${t.mood.join(", ")}] -> ${t.selectedFile}`);
    }
    return;
  }

  const id = getArg("id").trim();
  const prompt = getArg("prompt").trim();
  const moodRaw = getArg("mood").trim();
  const mv = getArg("mv").trim() || "chirp-v6";
  const force = process.argv.includes("--force");

  if (!id || !prompt) {
    console.error('用法: npx tsx scripts/generate-bgm.ts --id=<slug> --prompt="<纯器乐描述>" [--mood="国风,安静"] [--mv=chirp-v6] [--force]');
    process.exit(1);
  }

  const bgmDir = resolve(process.cwd(), "studio/public/bgm");
  mkdirSync(bgmDir, { recursive: true });
  const v1Rel = `bgm/${id}_v1.m4a`;
  const v2Rel = `bgm/${id}_v2.m4a`;
  const v1Abs = resolve(process.cwd(), "studio/public", v1Rel);

  if (existsSync(v1Abs) && !force) {
    console.log(`⏭️ 已存在缓存定制 BGM: ${v1Rel}（如需重生成请加 --force）`);
    return;
  }

  const { baseUrl, apiKey } = getTtapiCreds();
  console.log(`🎼 [Suno ${mv} 纯器乐] 提交定制 BGM [${id}]...`);
  console.log(`   Prompt: ${prompt}`);

  const submitRes = await fetch(`${baseUrl}/suno/v1/music`, {
    method: "POST",
    headers: { "TT-API-KEY": apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      custom: false,
      mv,
      make_instrumental: true,
      gpt_description_prompt: prompt,
    }),
    signal: AbortSignal.timeout(45_000),
  });
  const sub = (await submitRes.json()) as { status?: string; message?: string; data?: { jobId?: string } };
  if (sub.status !== "SUCCESS" || !sub.data?.jobId) {
    throw new Error(`TTAPI Suno 提交失败: ${JSON.stringify(sub)}`);
  }
  const jobId = sub.data.jobId;
  console.log(`   📌 jobId=${jobId}，轮询生成中...`);

  const t0 = Date.now();
  const deadline = t0 + 360_000;
  let musics: Array<{ title?: string; audioUrl?: string; duration?: string | number; tags?: string }> = [];

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 5000));
    const qRes = await fetch(`${baseUrl}/suno/v2/fetch?jobId=${encodeURIComponent(jobId)}`, {
      headers: { "TT-API-KEY": apiKey },
      signal: AbortSignal.timeout(35_000),
    });
    const q = (await qRes.json()) as {
      status?: string;
      message?: string;
      data?: { progress?: string; musics?: Array<{ title?: string; audioUrl?: string; duration?: string | number; tags?: string }> };
    };
    if (q.status === "FAILED") {
      throw new Error(`Suno 生成失败: ${q.message || JSON.stringify(q)}`);
    }
    if (q.status === "SUCCESS" && Array.isArray(q.data?.musics) && q.data.musics.length > 0) {
      musics = q.data.musics.filter((m) => Boolean(m.audioUrl));
      if (musics.length > 0) {
        console.log(`   ✅ 生成完成 (${Math.round((Date.now() - t0) / 1000)}s)，收到 ${musics.length} 个候选版本`);
        break;
      }
    }
    const elapsed = Math.round((Date.now() - t0) / 1000);
    console.log(`   ⏳ 等待中... (${elapsed}s, status=${q.status || "pending"}, progress=${q.data?.progress || "..."})`);
  }

  if (musics.length === 0) throw new Error("Suno 轮询超时，未返回音频链接");

  const savedRels: string[] = [];
  for (let i = 0; i < Math.min(2, musics.length); i++) {
    const rawMp3 = resolve(bgmDir, `${id}_v${i + 1}_raw.mp3`);
    const relM4a = i === 0 ? v1Rel : v2Rel;
    const absM4a = resolve(process.cwd(), "studio/public", relM4a);
    await downloadFile(musics[i].audioUrl!, rawMp3);
    normalizeForUnderscore(rawMp3, absM4a);
    try {
      unlinkSync(rawMp3);
    } catch {}
    const dur = probeDuration(absM4a);
    console.log(`   🎵 候选 v${i + 1}: ${relM4a} (${dur}s, title="${musics[i].title || ""}")`);
    savedRels.push(relM4a);
  }

  const dur1 = probeDuration(v1Abs);
  const entry: BgmEntry = {
    id,
    mood: moodRaw ? moodRaw.split(/[,，]/).map((s) => s.trim()).filter(Boolean) : [],
    prompt,
    model: mv,
    v1File: savedRels[0],
    v2File: savedRels[1],
    selectedFile: savedRels[0],
    durationSec: dur1,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  lib.tracks = [...lib.tracks.filter((t) => t.id !== id), entry];
  writeFileSync(libPath, `${JSON.stringify(lib, null, 2)}\n`, "utf8");
  console.log(`\n🎉 已写入 ${libPath}！请用 read_file 原生试听 v1 / v2，选定最贴合本期画面的一版。`);
}

main().catch((err) => {
  console.error("❌ generate-bgm 失败:", err);
  process.exit(1);
});
