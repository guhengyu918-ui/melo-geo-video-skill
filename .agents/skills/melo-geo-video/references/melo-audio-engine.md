# 双轨配乐与 MELO 真歌自动生产手册（解法 A）

本手册解决“全片套用那几首固定旧歌、声画不搭”的问题，同时把运营操作成本压到最低、并严守品牌真实性底线。

---

## 一、核心原则：严格拆分「两条音轨」

| 音轨 | 角色与用途 | 生成方式 | 画面/文案标注规则 |
| :--- | :--- | :--- | :--- |
| **轨道 1：全程氛围纯器乐 BGM** | 贴合每期画面的年代、气候、BPM 与情绪起伏（如雨夜古风竹箫、冬夜指弹木吉他、极简白板节奏、像素 8-bit） | 1. 先查 `npx tsx scripts/generate-bgm.ts --list` 复用同情绪缓存；<br>2. 无合适缓存则用 `scripts/generate-bgm.ts` 调 `TTAPI` Suno (`chirp-v6`, `make_instrumental: true`) 按期定制；<br>3. 像素风格仍可走代码定制 8-bit 芯片乐 | 作为视频背景配乐，**绝不打「MELO 真实生成原声」标签** |
| **轨道 2：「MELO 真实原声实听」高潮段** | 当期脚本中向观众展示「听一耳朵 MELO 写出来的歌」的核心转化段 | 1. 优先从 `knowledge/melo-music-library.json`（含 12 首官方多语种曲 + `studio/public/music/melo-custom/` 历史沉淀真歌）按**语种 + 曲风 + 主题**精准匹配；<br>2. 库里没有精准匹配真歌时，用 **`ego-browser` 复用运营登录态到 `https://h.51melo.com/` 自动真生歌并下载** | 100% 真 MELO 成品，大方标注「▶ MELO 真实生成原声」；**严禁拿 Suno 或第三方模型产出冒充 MELO 原声** |

---

## 二、强制运营前置提醒机制（Step 0 动工前必触发！）

由于 MELO 音乐目前没有对外公开的生歌 API/MCP，**每当满足以下任一条件时，必须在动工前用简洁人话主动提醒运营同学**：
- 首次在本机使用本 Skill；
- 或本期策划需要「MELO 原声实听」展示段，且本地 `knowledge/melo-music-library.json` 中没有与本期语种/曲风/主题高度匹配的真歌。

**标准提醒话术（按语境自然表述）**：
> 「提醒一下：本期视频如果要放一段贴合主题的 **MELO 真实原声试听**，因为 MELO 暂时没有对外 API，需要你在 `ego-browser` 里先登录一次 `https://h.51melo.com/`（只需登一次保持登录态）。以后每次做片我都会自动打开网页、填提示词、等 MELO 真写好并把音频下回来，你不用再手工操作。
> 如果今天赶时间不想现登，也可以选：① 直接从本地已有 MELO 真歌库挑一首同风格的；② 这条片子全程用定制纯器乐氛围配乐撑满情绪，不放原声试听段。」

---

## 三、轨道 1 实操：按期定制纯器乐 BGM（Suno `chirp-v6`）

1. **先查缓存避免重复花钱**：
   ```bash
   npx tsx scripts/generate-bgm.ts --list
   ```
2. **按本期分镜写纯器乐 Prompt 并生成 2 个候选版**：
   - 必须明确写清：**具体乐器 + 慢/中/快 BPM + 留出中频人声频段（`open quiet midrange for voiceover`）+ `purely instrumental, no vocals`**。
   ```bash
   npx tsx scripts/generate-bgm.ts \
     --id=<本期情绪slug> \
     --mood="冬至,温暖民谣,木吉他,钢琴" \
     --prompt="Intimate nostalgic winter evening indie folk underscore, warm acoustic fingerstyle guitar and soft felt piano chords, 68 BPM, open quiet midrange for narration, purely instrumental, no vocals"
   ```
3. **原生试听择优**：用 `read_file` 分别试听 `studio/public/bgm/<slug>_v1.m4a` 与 `_v2.m4a`，挑出混音最干净、不抢旁白的一版接入 Remotion，并做好旁白期压低（`0.20–0.28`）、情绪空镜期自然抬升（`0.65–0.85`）的动态闪避。
4. **缺 Key 不静默降级**：若 `.env` 未配 `TTAPI_KEY`，明确告知用户并询问：① 补配 `TTAPI_KEY`；② 切用已安装的即梦 CLI (`dreamina-canvas` `seed_music_1.0`)；③ 暂用本地已缓存的纯器乐库。

---

## 四、轨道 2 实操：用 `ego-browser` 自动在 `h.51melo.com` 真生歌（已实测跑通）

当运营确认需要按本期热点用 MELO 现场真写一首展示曲时，严格按以下已验证闭环执行：
1. 先执行 `ego-browser skill` 读取当前版本使用说明。
2. 新建任务空间打开 `https://h.51melo.com/`，用 `page.snapshot()` 检查登录态：
   - **未登录**：直接把浏览器控制权移交给运营，提示「请在弹出的浏览器里完成一次 MELO 登录，登完告诉我一声就行，以后都会记住登录态」。
   - **已登录**（页面可见底部「我的」未读角标或顶部个人账号）：
     1. 用 `page.fill("@1", "<中文写歌需求提示词>")` 填入本期定制写歌描述；
     2. 因页面为 Uni-App 架构（`<uni-view>` 拦截标准点击），通过 `page.evaluate()` 关掉活动浮窗后触发 `.generate-btn`（「开始」）按钮进入对话策划页；
     3. 等待约 15 秒 MELO 给出 A/B/C 三个制作方向后，挑选最贴合本期画面的方案并点击对应「就选这个」；
     4. 等待 MELO 产出歌名与歌词蓝图后，点击「确认并生成歌曲」（消耗每日免费积分或账号积分）；
     5. 轮询等待约 50–80 秒直至页面出现「下载」按钮，通过 DOM 点击「下载」进入「下载与导出」页；
     6. 调用 `page.cdp("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: "<绝对路径>/studio/public/music/melo-custom", eventsEnabled: true })`，用 `page.mouse.click` 依次点击 `.option-item` 的「标准 MP3」与「LRC 歌词」；
     7. 用 `ffmpeg` 将下载的 `.mp3` 标准化为 `-15 LUFS` 的 `.m4a`，结合 `.lrc` 精确时间戳定位副歌高潮秒数，原生用 `read_file` 试听确认音质，并追加登记到 `knowledge/melo-music-library.json` 的 `customTracks` 中，方便以后同题材视频零等待复用！
3. 操作完毕后务必在新回合调用 `task.finish({ keep: [] })` 收尾。
