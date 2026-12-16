/**
 * 短句级 Seed-TTS 3.0 合成器（专供 Canvas-Flow 无限画布逐句毫秒对齐）
 * 每句单独合成并记录精确 startSec / durationSec / startFrame / endFrame，彻底消除画面死寂。
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export interface CueItem {
  id: string;
  text: string;
  ttsText?: string;
  padSec?: number;
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface CanvasFlowManifest {
  id: string;
  format: "canvas-flow";
  fps: number;
  speaker: string;
  speed: number;
  instructions: string[];
  totalDurationSec?: number;
  totalFrames?: number;
  cues: CueItem[];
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

function resolveCreds() {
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
  if (!baseUrl || !apiKey) {
    throw new Error("Missing LITEGEN_BASE_URL or LITEGEN_API_KEY in .env");
  }
  return { baseUrl, apiKey };
}

async function speakStream(opts: {
  baseUrl: string;
  apiKey: string;
  speaker: string;
  text: string;
  speed: number;
  instructions: string[];
}): Promise<Buffer> {
  const wsBase = opts.baseUrl.replace(/^http/i, "ws");
  const url = `${wsBase}/api/tools/tts3/streaming/${encodeURIComponent(opts.speaker)}?api_key=${encodeURIComponent(opts.apiKey)}`;
  return new Promise<Buffer>((res, rej) => {
    const chunks: Buffer[] = [];
    let settled = false;
    let closeSent = false;
    const ws = new WebSocket(url);
    ws.binaryType = "arraybuffer";
    const done = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(t);
      try {
        if (ws.readyState === WebSocket.OPEN && !closeSent) {
          closeSent = true;
          ws.send(JSON.stringify({ event: "close" }));
        }
        ws.close(1000, "done");
      } catch {}
      if (err) rej(err);
      else if (!chunks.length) rej(new Error("empty audio"));
      else res(Buffer.concat(chunks));
    };
    const t = setTimeout(() => done(new Error("timeout")), 22_000);
    ws.addEventListener("open", () => {
      ws.send(
        JSON.stringify({
          event: "init",
          model_id: "doubao-seed-tts-3.0",
          audio_config: { format: "mp3", sample_rate: 48000, bit_rate: 160000, speed: opts.speed },
          ...(opts.instructions.length ? { instructions: opts.instructions.slice(0, 4) } : {}),
        }),
      );
    });
    ws.addEventListener("message", (ev) => {
      if (settled) return;
      if (typeof ev.data !== "string") {
        const b = Buffer.from(ev.data as ArrayBuffer);
        if (b.length) chunks.push(b);
        return;
      }
      const msg = JSON.parse(ev.data) as Record<string, unknown>;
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
        done();
      } else if (event === "error") {
        done(new Error(String(msg.message || msg.error || "tts error")));
      }
    });
    ws.addEventListener("error", () => done(new Error("ws error")));
    ws.addEventListener("close", () => {
      if (!settled) done(chunks.length ? undefined : new Error("early close"));
    });
  });
}

function probeSec(file: string): number {
  const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file])
    .toString()
    .trim();
  return Math.round(Number.parseFloat(s) * 1000) / 1000;
}

async function main() {
  const pathArg = process.argv[2] || "episodes/canvas-flow-a.json";
  const manifestPath = resolve(process.cwd(), pathArg);
  const m = JSON.parse(readFileSync(manifestPath, "utf8")) as CanvasFlowManifest;
  const creds = resolveCreds();
  const relDir = `voice/${m.id}`;
  const absDir = resolve(process.cwd(), "studio/public", relDir);
  mkdirSync(absDir, { recursive: true });

  console.log(`🎙️ 短句级 Seed-TTS 3.0 合成 | ${m.id} | 共 ${m.cues.length} 句`);
  let cursorFrame = 0;
  let cursorSec = 0;

  for (const cue of m.cues) {
    const speakText = (cue.ttsText || cue.text).trim();
    const hash = createHash("sha256")
      .update(JSON.stringify([m.speaker, m.speed, m.instructions, speakText]))
      .digest("hex")
      .slice(0, 10);
    const fname = `${cue.id}_${hash}.mp3`;
    const absPath = join(absDir, fname);
    const relPath = `${relDir}/${fname}`;

    if (!existsSync(absPath)) {
      const buf = await speakStream({
        baseUrl: creds.baseUrl,
        apiKey: creds.apiKey,
        speaker: m.speaker,
        text: speakText,
        speed: m.speed,
        instructions: m.instructions,
      });
      writeFileSync(absPath, buf);
    }

    const durSec = probeSec(absPath);
    const padSec = cue.padSec ?? 0.18;
    const speakingFrames = Math.max(1, Math.round(durSec * m.fps));
    const totalFrames = Math.max(1, Math.round((durSec + padSec) * m.fps));

    cue.audioFile = relPath;
    cue.durationSec = durSec;
    cue.startSec = Math.round(cursorSec * 1000) / 1000;
    cue.startFrame = cursorFrame;
    cue.speakingFrames = speakingFrames;
    cue.totalFrames = totalFrames;

    console.log(`  ✅ ${cue.id} | start=${cue.startSec.toFixed(2)}s (f=${cue.startFrame}) | dur=${durSec.toFixed(2)}s (+${padSec}s) | ${cue.text.slice(0, 22)}`);
    cursorSec += durSec + padSec;
    cursorFrame += totalFrames;
  }

  m.totalDurationSec = Math.round(cursorSec * 100) / 100;
  m.totalFrames = cursorFrame;
  writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");
  console.log(`\n✨ 完成！总时长 ${m.totalDurationSec}s (${m.totalFrames} frames @ ${m.fps}fps)`);
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
