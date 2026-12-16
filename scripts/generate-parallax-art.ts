/**
 * 调用秒播 Litegen（Nano Banana 2.1）生成 2.5D 电影叙事插画素材（支持传入任意 episode JSON 与缓存复用，绝不重复计费）
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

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

async function generateImage(prompt: string, outPath: string, aspect = "16:9") {
  if (existsSync(outPath)) {
    console.log(`⏭️ 已存在跳过：${outPath}`);
    return;
  }
  mkdirSync(dirname(outPath), { recursive: true });
  const { baseUrl, apiKey } = getCreds();
  const reqId = `geo_nb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  console.log(`🎨 提交 Nano Banana 生图任务: ${outPath}`);
  const subRes = await fetch(`${baseUrl}/api/tools/image/submit`, {
    method: "POST",
    headers: { Authorization: apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      request_id: reqId,
      model: "nano-banana-2.1",
      prompt,
      capability: "gen",
      expectation: { aspect_ratio: aspect },
    }),
    signal: AbortSignal.timeout(60_000),
  });
  const sub = (await subRes.json()) as { status?: number; msg?: string; data?: { task_id?: string; status?: string; result_url?: string } };
  if (sub.status !== 20000 || !sub.data?.task_id) {
    throw new Error(`提交失败: ${JSON.stringify(sub)}`);
  }

  let url = sub.data.status === "completed" ? sub.data.result_url : undefined;
  const taskId = sub.data.task_id;
  const deadline = Date.now() + 240_000;
  while (!url) {
    await new Promise((r) => setTimeout(r, 3000));
    if (Date.now() > deadline) throw new Error("生图超时");
    const qRes = await fetch(`${baseUrl}/api/tools/query_task`, {
      method: "POST",
      headers: { Authorization: apiKey, "content-type": "application/json" },
      body: JSON.stringify({ task_id: taskId }),
      signal: AbortSignal.timeout(20_000),
    });
    const q = (await qRes.json()) as { data?: { status?: string; result_url?: string; error_message?: string } };
    if (q.data?.status === "completed" && q.data.result_url) {
      url = q.data.result_url;
    } else if (q.data?.status === "failed") {
      throw new Error(`生图失败: ${q.data.error_message}`);
    }
  }

  const imgRes = await fetch(url);
  if (!imgRes.ok) throw new Error(`下载图片失败 HTTP ${imgRes.status}`);
  const buf = Buffer.from(await imgRes.arrayBuffer());
  writeFileSync(outPath, buf);
  console.log(`✅ 保存成功 (${Math.round(buf.length / 1024)} KB): ${outPath}`);
}

async function main() {
  const manifestArg = process.argv.find((a) => a.endsWith(".json"));
  const publicDir = resolve(process.cwd(), "studio/public");

  if (manifestArg) {
    const ep = JSON.parse(readFileSync(resolve(process.cwd(), manifestArg), "utf8")) as {
      visuals?: {
        scene1Image?: string;
        scene2Image?: string;
        scene1Prompt?: string;
        scene2Prompt?: string;
      };
    };
    const v = ep.visuals;
    if (!v?.scene1Prompt || !v?.scene1Image || !v?.scene2Prompt || !v?.scene2Image) {
      throw new Error(`Manifest ${manifestArg} 缺少 visuals.scene1/scene2 配置`);
    }
    await Promise.all([
      generateImage(v.scene1Prompt, join(publicDir, v.scene1Image), "16:9"),
      generateImage(v.scene2Prompt, join(publicDir, v.scene2Image), "16:9"),
    ]);
    return;
  }

  const dir = join(publicDir, "art");
  mkdirSync(dir, { recursive: true });
  await generateImage(
    "Widescreen cinematic painterly anime documentary illustration, warm dusk sunlight streaming through tall wooden lattice windows into a tranquil modern-traditional Chinese music studio desk, an exquisite wooden pipa and guzheng resting beside studio headphones and a warm glowing desk lamp, drifting golden dust motes, Makoto Shinkai meets warm ink-wash film color palette, rich depth of field, spacious upper composition, no text, no letters, no watermark",
    join(dir, "parallax-scene1-studio.jpg"),
    "16:9",
  );
  await generateImage(
    "Widescreen cinematic painterly film art, poetic Chinese landscape where misty ink-blue mountain ridges meet a shimmering golden sunset sea horizon, warm amber clouds, soft drifting golden light particles, deep atmospheric perspective for 2.5D parallax camera move, serene epic mood, high aesthetic editorial illustration, strictly no text, no characters, no watermark",
    join(dir, "parallax-scene2-shanhai.jpg"),
    "16:9",
  );
}

main().catch((err) => {
  console.error("❌", err);
  process.exit(1);
});
