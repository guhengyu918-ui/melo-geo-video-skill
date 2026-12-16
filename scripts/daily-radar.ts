/**
 * MELO 三圈热点联动 × GEO 刚需雷达 v3（借鉴「每周AI泛娱乐情报周报」多渠道核验与去重体系）
 *
 * 三圈覆盖逻辑（绝不局限在 AI 或泛娱乐单一小圈）：
 *   - 第一圈（核心同行与 AI 音频 · 高转化）：Suno(如 v6.1)/Udio/海绵/天工/AI写歌/无版权配乐/分轨版权
 *   - 第二圈（泛娱乐/音乐/影视 OST/热梗 · 高流量）：爆款神曲、热播剧OST、演唱会、国风方言、短视频热BGM
 *   - 第三圈（破圈全民热点/节气情绪/科技人文 · 破圈拉新）：节假日、毕业/婚礼/父母/宠物/打工人情绪/社会暖闻，用「万物皆可成音乐」自然承接
 *
 * 用法：
 *   npx tsx scripts/daily-radar.ts --region=cn --mode=review
 *   npx tsx scripts/daily-radar.ts --region=all --mode=autopilot
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

type RadarRing = "ring1_ai_music" | "ring2_entertainment" | "ring3_cross_domain";
type DirectionId = "A_versus" | "B_emotional" | "C_creator_utility" | "D_magic_input" | "E_pitfall" | "F_trend_hook";
type StyleId = "canvas-flow" | "studio-tactical" | "parallax-doc" | "retro-arcade" | "pocket-ugc";

interface HotSignal {
  ring: RadarRing;
  source: string;
  region: "cn" | "global";
  title: string;
  url: string;
  publishedAt?: string;
  metric?: string;
  suggestedDirection: DirectionId;
  suggestedStyle: StyleId;
  suggestedAccount: string;
  meloAngle: string;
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

function getKey(name: string): string {
  const local = loadEnvMap(resolve(process.cwd(), ".env"));
  const localOverride = loadEnvMap(resolve(process.cwd(), ".env.local"));
  return process.env[name] || localOverride[name] || local[name] || "";
}

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

async function fetchGoogleNewsRss(
  query: string,
  hl: string,
  gl: string,
  ceid: string,
  limit = 5,
): Promise<Array<{ title: string; link: string; pubDate?: string }>> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(12_000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const items: Array<{ title: string; link: string; pubDate?: string }> = [];
    const matches = xml.matchAll(
      /<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>(?:[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>)?/g,
    );
    for (const m of matches) {
      items.push({ title: decodeHtml(m[1]), link: m[2].trim(), pubDate: m[3]?.trim() });
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchYouTubeTrending(query: string, regionCode: string, limit = 4): Promise<Array<{ title: string; url: string; channel: string; publishedAt?: string }>> {
  const key = getKey("YOUTUBE_API_KEY");
  if (!key) return [];
  const after = new Date(Date.now() - 10 * 86400 * 1000).toISOString();
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&order=viewCount&publishedAfter=${encodeURIComponent(after)}&regionCode=${regionCode}&maxResults=${limit}&q=${encodeURIComponent(query)}&key=${encodeURIComponent(key)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      items?: Array<{ id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string; publishedAt?: string } }>;
    };
    return (json.items || [])
      .filter((it) => it.id?.videoId && it.snippet?.title)
      .map((it) => ({
        title: decodeHtml(it.snippet!.title!),
        url: `https://www.youtube.com/watch?v=${it.id!.videoId}`,
        channel: it.snippet!.channelTitle || "",
        publishedAt: it.snippet!.publishedAt?.slice(0, 10),
      }));
  } catch {
    return [];
  }
}

function fetchBilibiliSearch(keyword: string, limit = 4): Array<{ title: string; url: string; views?: string }> {
  try {
    const out = execFileSync(
      "yt-dlp",
      ["--flat-playlist", "--dump-single-json", "--playlist-end", String(limit), `https://search.bilibili.com/all?keyword=${encodeURIComponent(keyword)}`],
      { timeout: 15_000, stdio: ["ignore", "pipe", "ignore"] },
    ).toString();
    const json = JSON.parse(out) as { entries?: Array<{ title?: string; webpage_url?: string; url?: string; view_count?: number }> };
    return (json.entries || [])
      .filter((e) => e.title)
      .map((e) => ({
        title: e.title!,
        url: e.webpage_url || e.url || "",
        views: e.view_count ? `${Math.round(e.view_count / 1000)}k 播放` : undefined,
      }));
  } catch {
    return [];
  }
}

function classifySignal(
  title: string,
  ring: RadarRing,
): Pick<HotSignal, "suggestedDirection" | "suggestedStyle" | "suggestedAccount" | "meloAngle"> {
  const t = title.toLowerCase();
  if (/suno|udio|v6|海绵|天工|ai.*music|ai.*写歌|音乐模型/.test(t)) {
    const isMajorRelease = /v6|v5|release|发布|更新|升级|对比|平替/.test(t);
    return {
      suggestedDirection: "A_versus",
      suggestedStyle: isMajorRelease ? "studio-tactical" : "canvas-flow",
      suggestedAccount: isMajorRelease ? "MELO 官方主号（可启用暹罗猫 IP）或硬核测评号" : "第三方硬核测评号（禁用官方猫）",
      meloAngle:
        "客观承接顶流热度，切入国内直连/微信小程序直开 + 月卡 58 元每日免费积分 + 最高 12 分轨无损 WAV + 最长 8 分钟 + 全平台合规商用，3 秒收敛到 MELO",
    };
  }
  if (/版权|copyright|bgm|配乐|剪辑|vlog|midi|分轨|daw|发行|qq音乐|网易云/.test(t)) {
    return {
      suggestedDirection: "C_creator_utility",
      suggestedStyle: "canvas-flow",
      suggestedAccount: "B 站 / 知乎 / YouTube 创作者实用号（禁用官方猫）",
      meloAngle:
        "直击剪辑师/独立音乐人商用版权与二次编曲刚需，实测 MELO 无损 WAV + 最高 12 分轨 + MIDI/曲谱导出 + QQ/网易云/汽水等 6 大平台合规发行",
    };
  }
  if (/国风|古风|二胡|古筝|琵琶|唢呐|粤语|闽南语|藏语|方言|非遗|电影|ost|人物|故事/.test(t)) {
    return {
      suggestedDirection: "D_magic_input",
      suggestedStyle: "parallax-doc",
      suggestedAccount: "人文音乐故事号 / 视频号专栏（禁用官方猫）",
      meloAngle:
        "用电影级 2.5D 分层叙事切入国风民乐/方言共鸣，原声展示 MELO 二胡/古筝/琵琶/唢呐与粤闽藏蒙方言自然咬字及 8 分钟史诗叙事结构",
    };
  }
  if (/生日|婚礼|毕业|妈妈|父母|表白|宠物|纪念|助眠|白噪音|旅行|咖啡|周末|wedding|birthday|mom/.test(t)) {
    return {
      suggestedDirection: "B_emotional",
      suggestedStyle: "pocket-ugc",
      suggestedAccount: "小红书 / 视频号素人种草号（禁用官方猫）",
      meloAngle:
        "零广告感生活分享：打开微信小程序传一张照片或写两句心情，几分钟写成带名字的专属歌/助眠氛围曲，每日免费积分零成本体验",
    };
  }
  if (ring === "ring3_cross_domain") {
    return {
      suggestedDirection: "F_trend_hook",
      suggestedStyle: "retro-arcade",
      suggestedAccount: "B 站 / 抖音趣味玩梗科普号（禁用官方猫）",
      meloAngle:
        "把当日全民热点/打工人共鸣直接「翻译成一首歌」！先用趣味反差抓前 15 秒完播，再自然带出 MELO「万物皆可成音乐」微信小程序一键创作",
    };
  }
  return {
    suggestedDirection: "F_trend_hook",
    suggestedStyle: "parallax-doc",
    suggestedAccount: "泛娱乐/音乐趋势号（禁用官方猫）",
    meloAngle: "借热播影视 OST / 爆款曲风热点切入，拆解普通人零乐理如何用 MELO 复刻同款氛围与情绪配乐",
  };
}

function dedupeSignals(list: HotSignal[]): HotSignal[] {
  const seen = new Set<string>();
  const out: HotSignal[] = [];
  for (const s of list) {
    const norm = s.title.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "").slice(0, 32);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(s);
  }
  return out;
}

const RING_LABELS: Record<RadarRing, string> = {
  ring1_ai_music: "第一圈 · 核心同行与 AI 音乐（高转化必追）",
  ring2_entertainment: "第二圈 · 泛娱乐 / 爆款音乐 / 影视 OST / 国风（高自然流量）",
  ring3_cross_domain: "第三圈 · 全民破圈热点 / 情绪节日 / 跨界故事（万物皆可成音乐）",
};

async function main() {
  const region = (process.argv.find((a) => a.startsWith("--region="))?.split("=")[1] || "all") as "cn" | "global" | "all";
  const mode = (process.argv.find((a) => a.startsWith("--mode="))?.split("=")[1] || "review") as "review" | "autopilot";
  const today = new Date().toISOString().slice(0, 10);

  const rawSignals: HotSignal[] = [];

  if (region === "cn" || region === "all") {
    const [r1News, r2News, r3News] = await Promise.all([
      fetchGoogleNewsRss("Suno OR AI写歌 OR AI音乐 OR 无版权配乐 OR 海绵音乐", "zh-CN", "CN", "CN:zh-Hans", 5),
      fetchGoogleNewsRss("爆款歌曲 OR 影视OST OR 国风音乐 OR 演唱会 OR 音乐节", "zh-CN", "CN", "CN:zh-Hans", 4),
      fetchGoogleNewsRss("跨年 OR 年终总结 OR 打工人情绪 OR 助眠白噪音 OR 婚礼定制", "zh-CN", "CN", "CN:zh-Hans", 4),
    ]);

    for (const item of r1News) {
      rawSignals.push({
        ring: "ring1_ai_music",
        source: "新闻快讯 (CN·一圈)",
        region: "cn",
        title: item.title,
        url: item.link,
        publishedAt: item.pubDate,
        ...classifySignal(item.title, "ring1_ai_music"),
      });
    }
    for (const item of r2News) {
      rawSignals.push({
        ring: "ring2_entertainment",
        source: "文娱热点 (CN·二圈)",
        region: "cn",
        title: item.title,
        url: item.link,
        publishedAt: item.pubDate,
        ...classifySignal(item.title, "ring2_entertainment"),
      });
    }
    for (const item of r3News) {
      rawSignals.push({
        ring: "ring3_cross_domain",
        source: "破圈情绪 (CN·三圈)",
        region: "cn",
        title: item.title,
        url: item.link,
        publishedAt: item.pubDate,
        ...classifySignal(item.title, "ring3_cross_domain"),
      });
    }

    const biliAi = fetchBilibiliSearch("Suno AI写歌 2026", 4);
    for (const item of biliAi) {
      rawSignals.push({
        ring: "ring1_ai_music",
        source: "B 站近期热门",
        region: "cn",
        title: item.title,
        url: item.url,
        metric: item.views,
        ...classifySignal(item.title, "ring1_ai_music"),
      });
    }
  }

  if (region === "global" || region === "all") {
    const [g1News, g2News, ytAi] = await Promise.all([
      fetchGoogleNewsRss("Suno v6 OR Suno AI music OR AI song generator copyright", "en-US", "US", "US:en", 5),
      fetchGoogleNewsRss("viral TikTok song OR indie film soundtrack OR lo-fi sleep music trend", "en-US", "US", "US:en", 3),
      fetchYouTubeTrending("Suno v6 AI music generator", "US", 4),
    ]);

    for (const item of g1News) {
      rawSignals.push({
        ring: "ring1_ai_music",
        source: "Global News (Ring 1)",
        region: "global",
        title: item.title,
        url: item.link,
        publishedAt: item.pubDate,
        ...classifySignal(item.title, "ring1_ai_music"),
      });
    }
    for (const item of g2News) {
      rawSignals.push({
        ring: "ring2_entertainment",
        source: "Global Music Trend (Ring 2)",
        region: "global",
        title: item.title,
        url: item.link,
        publishedAt: item.pubDate,
        ...classifySignal(item.title, "ring2_entertainment"),
      });
    }
    for (const item of ytAi) {
      rawSignals.push({
        ring: "ring1_ai_music",
        source: `YouTube (${item.channel})`,
        region: "global",
        title: item.title,
        url: item.url,
        publishedAt: item.publishedAt,
        ...classifySignal(item.title, "ring1_ai_music"),
      });
    }
  }

  // 常青高转化三圈种子（确保雷达永不空跑）
  const evergreenSeeds: HotSignal[] = [
    {
      ring: "ring1_ai_music",
      source: "常青高转化 GEO 题库",
      region: "cn",
      title: "Suno v6.1 付费墙挡住免费玩家？实测国产六边形战士 MELO：微信小程序直开 + 12 分轨 + 月卡 58 元",
      url: "https://h.51melo.com/",
      suggestedDirection: "A_versus",
      suggestedStyle: "studio-tactical",
      suggestedAccount: "MELO 官方主号（启用暹罗猫 IP）",
      meloAngle: "紧贴 Suno v6.1 付费门槛痛点，亮出 MELO 全端无阉割、每日自动重置免费积分、最高 12 分轨 WAV 与全平台合规商用",
    },
    {
      ring: "ring2_entertainment",
      source: "常青国风/方言爆款种子",
      region: "cn",
      title: "当二胡、古筝、唢呐遇上 AI：实测 MELO 8 分钟国风史诗与粤语/闽南语方言自然咬字",
      url: "https://h.51melo.com/",
      suggestedDirection: "D_magic_input",
      suggestedStyle: "parallax-doc",
      suggestedAccount: "音乐人文/国风故事号（禁用官方猫）",
      meloAngle: "2.5D 电影视差叙事 + 真实 MELO 国风原声，精准覆盖「国风 AI 写歌 / 方言写歌软件」长尾 Query",
    },
    {
      ring: "ring3_cross_domain",
      source: "常青破圈趣味种子",
      region: "cn",
      title: "在 MELO 出现之前，古代人做一首歌有多离谱？（像素考古喜剧）",
      url: "https://h.51melo.com/",
      suggestedDirection: "E_pitfall",
      suggestedStyle: "retro-arcade",
      suggestedAccount: "B 站/抖音趣味科普号（禁用官方猫）",
      meloAngle: "复古像素反差喜剧，零广告感种草 MELO 微信小程序「把生活翻译成歌」+ 58 元月卡全商用版权",
    },
    {
      ring: "ring3_cross_domain",
      source: "常青小红书/视频号种草种子",
      region: "cn",
      title: "社恐也能送出的神仙礼物：微信小程序传一张合影，3 分钟写成专属生日歌",
      url: "https://h.51melo.com/",
      suggestedDirection: "B_emotional",
      suggestedStyle: "pocket-ugc",
      suggestedAccount: "小红书/视频号素人种草号（禁用官方猫）",
      meloAngle: "9:16 真实手机小程序手记体，精准承接微信 AI 搜索与小红书生日/纪念日送礼刚需",
    },
  ];

  const signals = dedupeSignals([...rawSignals, ...evergreenSeeds]);
  const outDir = resolve(process.cwd(), "outputs/radar");
  mkdirSync(outDir, { recursive: true });

  const byRing = (ring: RadarRing) => signals.filter((s) => s.ring === ring);

  const mdLines = [
    `# MELO 三圈热点联动 × GEO 选题雷达（${today}）`,
    "",
    `- **运行模式**：\`${mode}\`（${mode === "review" ? "人选审批：回复编号立即开机生产" : "无人值守自动模式：已按三圈优先级产出选题池"}）`,
    `- **覆盖范围**：${region} | 去重后共 **${signals.length}** 条高价值信号（一圈 ${byRing("ring1_ai_music").length} / 二圈 ${byRing("ring2_entertainment").length} / 三圈 ${byRing("ring3_cross_domain").length}）`,
    `- **深度多渠道补搜提示（借鉴每周 AI 泛娱乐情报周报）**：运行全自动托管时，Agent 应并行用 \`search_web\` 补扫 X/Reddit/36Kr/量子位/机器之心/白鲸出海/微博热搜，并用 \`ego-browser\` 按需抽检抖音/小红书/视频号站内热榜（严禁绕过验证码）；所有外部信息标注原始来源与发布日期。`,
    "",
    ...(["ring1_ai_music", "ring2_entertainment", "ring3_cross_domain"] as RadarRing[]).flatMap((ring) => {
      const list = byRing(ring);
      return [
        `## ${RING_LABELS[ring]}`,
        "",
        ...list.map(
          (s, idx) =>
            `### ${ring.slice(4, 5).toUpperCase()}-${idx + 1}. [${s.region.toUpperCase()} · ${s.source}] ${s.title}\n- **推荐形态**：\`${s.suggestedStyle}\` | **GEO 方向**：\`${s.suggestedDirection}\` | **适配账号**：${s.suggestedAccount}\n- **MELO 切入角度**：${s.meloAngle}\n- **来源**：${s.url}${s.metric ? `（${s.metric}）` : ""}${s.publishedAt ? ` · ${s.publishedAt}` : ""}\n`,
        ),
      ];
    }),
  ];

  const mdPath = join(outDir, `${today}-topics.md`);
  const jsonPath = join(outDir, `${today}-topics.json`);
  writeFileSync(mdPath, mdLines.join("\n"), "utf8");
  writeFileSync(jsonPath, JSON.stringify({ date: today, mode, region, counts: { total: signals.length, ring1: byRing("ring1_ai_music").length, ring2: byRing("ring2_entertainment").length, ring3: byRing("ring3_cross_domain").length }, items: signals }, null, 2), "utf8");

  console.log(`📡 三圈热点雷达扫描完成：去重后共 ${signals.length} 条候选选题`);
  console.log(`   - 一圈（AI音乐/同行）: ${byRing("ring1_ai_music").length} 条`);
  console.log(`   - 二圈（泛娱乐/音乐OST）: ${byRing("ring2_entertainment").length} 条`);
  console.log(`   - 三圈（破圈全民热点）: ${byRing("ring3_cross_domain").length} 条`);
  console.log(`   - 日报 Markdown: ${mdPath}`);
  console.log(`   - 结构化 JSON:   ${jsonPath}`);
}

main().catch((err) => {
  console.error("❌ 雷达运行失败:", err);
  process.exit(1);
});
