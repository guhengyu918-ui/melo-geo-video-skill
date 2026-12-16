# 免费内部 MiniMax H3（`h3-normal`）+ Nano Banana + Seed-TTS 3.0 实操手册

本手册已完全自包含在 Skill 内部，不依赖任何个人本地目录；团队成员只需在项目根目录 `.env` 填入 `LITEGEN_BASE_URL` 与 `LITEGEN_API_KEY` 即可直接复现 98 分真人实拍分屏成片。

## 1. 为什么用 `h3-normal`？
- `h3-normal` 是公司内部自建单卡 GPU 服务，**`costPerSec: 0`（不计费）**；
- 支持 2–15 秒连续音画同步视频（推荐每段 **8 秒**，单段耗时约 115–127 秒，稳定性最高且极少跑飞）；
- 原生中文口型同步，只需在 Prompt 中用 `<d>台词内容</d>` 包裹说话内容；
- 支持传入首帧定妆照（`image_urls`）和参考声线（`audio_list`），保证同一账号几十条视频的**长相与声音 100% 锁定一致**！

## 2. 实测跑通的 5 步黄金流水线（零翻车）

1. **定妆 1 张 4:3 自然光感首帧（`nano-banana-2.1`）**：
   - 同一个账号只需生成 1 次，之后把 `presenterRemoteUrl` 和本地 `presenter_keyframe.jpg` 存进 `knowledge/accounts.json` 长期复用！
   - 背景墙与桌面留干净自然虚化光源，严禁让图片模型画带文字的假界面。
   - 顺手用 macOS 原生 Vision（`VNGenerateForegroundInstanceMaskRequest`）1 秒抠出带发丝透明背景的 `presenter_cutout.png`，直接用于配套 4 尺寸封面！
2. **生成 1 段 100% 纯干声参考音（`seed-tts-3.0`）**：
   - 调用秒播网关 `POST /api/tools/audio/submit`（`model: "seed-tts-3.0"`），4 秒返回公网 HTTPS `.mp3` 链接。
   - **血泪避坑**：绝对不要用 `seed-audio-1.5` 生成人声参考！它会自动混入流行吉他伴奏，导致 H3 全程带杂音伴奏。
3. **连续排队提交 4 段 8 秒 `h3-normal` 真人口播**：
   - 运行 `npx tsx scripts/generate-h3-presenter.ts episodes/<episode>.json`；
   - 脚本会立即把每段 `taskId` 持久化写回分镜 JSON，并在查询遇到瞬时网络超时 / 5xx 时自动重试（最多 12 次），防止单卡排队期间白跑；
   - **3 条硬约束（违反必报错或读错）**：
     1. `image_urls` 与 `audio_list` 必须是公网 HTTP(S) URL，禁止传 `data:` base64；
     2. **绝不传 `negative_prompt`**（传了会直接报错）；
     3. `<d>...</d>` 台词里尽量把 `MELO` 写成 `Melo` 或 `麦乐`，数字写中文读法（如 `六点一`、`五十`、`五十八`、`十二`），避免口型或读音念成逐字母拼读。
4. **原生看每段毛片 + `ffmpeg` 精准收口与响度统一**：
   - H3 偶尔会在 8 秒末尾台词说完后补 0.5–1.5 秒多余叹词或尾音，务必用 `read_file` 原生听看每段 `h01.mp4`–`h04.mp4`，找准最后一个字落音后 +0.12s 用 `ffmpeg` 裁成 `h0x_cut.mp4` 并统一 `loudnorm=I=-15:TP=-1.5:LRA=11`；
   - 把精确时长回写 `actualDurationSec` 并配置逐句单行 `subtitles: [{ startRatio, endRatio, text }]`。
5. **Remotion 渲染成片 + 强制同步渲染 4 尺寸配套封面**：
   - 运行 `npx tsx scripts/render-h3-split.ts episodes/<episode>.json`：
     - 自动输出 `9:16` 1080p 成片 + `.srt` 外挂字幕；
     - 自动输出同系列 **4 尺寸高点击配套封面**（`16:9 / 9:16 / 3:4 / 4:3`）；
   - 最后用 `read_file` 原生完整观看轻量预览成片 + 全部 4 张封面，全部过关再交卷！
