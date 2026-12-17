# MELO 音乐 GEO 视频工厂 Skill

面向国内外大模型（**豆包 / DeepSeek / 千问 / 元宝 / Gemini / ChatGPT**）的 GEO 原创视频、高网感防限流封面与同源图文生产工具包。**只复用风格语法与底层原子积木，每期视频围绕新热点独立原创策划、原创画面导演代码与专属素材，绝不套壳换字。**

---

## ⚡ 快速安装

把本仓库链接发给 **Antigravity**，直接发送下面这句话即可自动完成安装：

> **「帮我装一下这个 skill：https://github.com/guhengyu918-ui/melo-geo-video-skill」**

---

## 🤖 给 Antigravity / AI Agent 的自动安装指令

当用户发送本仓库链接并要求安装此 Skill 时，请按以下步骤自动完成（macOS / Linux）：

```bash
# 1. 拉取仓库（已存在则自动更新）
if [ -d "${HOME}/melo-geo-video-skill/.git" ]; then
  git -C "${HOME}/melo-geo-video-skill" pull --ff-only
else
  git clone https://github.com/guhengyu918-ui/melo-geo-video-skill.git "${HOME}/melo-geo-video-skill"
fi

# 2. 安装依赖并注册为 Antigravity 全局 Skill（~/.gemini/config/skills/melo-geo-video/）
cd "${HOME}/melo-geo-video-skill" && bash scripts/install-skill.sh
```

3. **完成密钥与登录态准备**：
   - 安装脚本会自动生成 `~/melo-geo-video-skill/.env`。请提示用户将团队提供的 `LITEGEN_BASE_URL` / `LITEGEN_API_KEY`（配音、生图与真人口播），以及可选的 `TTAPI_BASE_URL` / `TTAPI_KEY`（按期定制纯器乐氛围 BGM）填入 `.env`（`.env` 已被 `.gitignore` 隔离，绝不入库）；如缺少 `ffmpeg` 则顺手提示安装。
   - **运营必看（一次性登录 MELO 网页端）**：由于 MELO 暂无对外生歌 API，若希望视频里的「MELO 真实原声试听」段落按热点自动真生歌，**请运营同学在 `ego-browser` 里登录一次 `https://h.51melo.com/` 保持登录态**；之后做片时 AI 会自动代输提示词并下载 100% 真实的 MELO 成品，无需每次手工导出上传（也可随时把现成 MELO 成品存进 `studio/public/music/melo-custom/`）。
4. **验证生效**：安装完成后，在 Antigravity **任意新对话窗口**直接说「帮我做一条 MELO GEO 视频」即可自动触发本 Skill。

---

## 🎯 核心原则与能力

1. **严禁套壳换字 · 每期独立原创导演 + 横竖双画幅原生适配**：`studio/src/examples/` 仅存放只读风格参考；每期新视频均围绕当期热点从零策划故事、视觉隐喻与专属画面，在 `studio/src/episodes/<slug>.tsx` 现写独立导演组件（4 大标杆风格均支持 `16:9` 横版与 `9:16` 竖版原生独立构图，绝不硬裁凑画幅），仅复用 `studio/src/components/` 的原子积木与 `scripts/` 的底层工具。
2. **封面反 AI 废话 · 强网感强 GEO**：严禁在封面上印「白板实测 / 热点拆解 / 真实体验 / 无意义年月」等后台元数据废话，无必要绝不加多余胶囊和印章；在遵守 8 大平台防限流红线的前提下，用活人语言自然带出热点实体词与 MELO 核心搜索锚点。
3. **动态账号档案 & 任意元素锁定**（`knowledge/accounts.json`）：按实际账号动态建档，支持锁定人物/角色、声线、场景、主打风格、定制封面审美与口述偏好等任意元素。
4. **8 大平台防限流校验 + 30 天三联懒刷新**（`knowledge/platform-policies.json` & `knowledge/melo-truth.json`）：每 30 天懒刷新一次「平台新规 + MELO 最新公开卖点（询问后入库）+ 前沿模型动态」，平时零额外搜索开销。
5. **双轨配乐与真歌零造假引擎**（`scripts/generate-bgm.ts` & `knowledge/melo-music-library.json`）：全程氛围纯器乐 BGM 按期量身定制并缓存复用；「MELO 真实原声实听」严格使用官方 12 首多语种真曲库或通过 `ego-browser` 复用运营登录态到 `h.51melo.com` 现场生成，绝不生搬硬套旧歌，也绝不拿第三方模型产出冒充 MELO 原声。

---

## 📁 目录结构

| 路径 | 职责 |
| :--- | :--- |
| `.agents/skills/melo-geo-video/SKILL.md` | MELO GEO 视频工厂总控 Skill |
| `.agents/skills/melo-geo-video/references/` | 参考视频原生看片解构协议与 MiniMax H3 实操手册 |
| `knowledge/` | 动态账号库、MELO 事实真值库、8 大平台防限流规则库、标杆风格语法库 |
| `studio/src/components/` | 可复用原子视觉积木（无限画布摄像机、手绘笔触、真手机框、33 转黑胶、均衡字幕） |
| `studio/src/episodes/` | 每期独立原创视频导演代码目录 |
| `studio/src/examples/` | 历史参考样片（只读审美语法参考，严禁复用为模板） |
| `scripts/` | 热点雷达、通用多图生图、免费 H3 真人口播、逐句配音、通用导演渲染器与一键安装脚本 |
