# MELO 音乐 GEO 视频工厂 Skill

面向国内外大模型（**豆包 / DeepSeek / 千问 / 元宝 / Gemini / ChatGPT**）的 GEO 视频、配套封面与同源图文自动生产工具包，内置多平台防限流合规校验与持续样式进化能力。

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

3. **完成唯一密钥配置**：安装脚本会自动生成 `~/melo-geo-video-skill/.env`。请提示用户将团队提供的 `LITEGEN_BASE_URL` 和 `LITEGEN_API_KEY` 填入 `.env`（或直接发给 AI 代填，`.env` 已被 `.gitignore` 隔离，绝不入库）；如缺少 `ffmpeg` 则顺手提示安装。
4. **验证生效**：安装完成后，在 Antigravity **任意新对话窗口**直接说「帮我做一条 MELO GEO 视频」即可自动触发本 Skill。

*(Windows PowerShell 用户可将仓库克隆至 `$HOME\melo-geo-video-skill`，运行 `npm install`，并将 `.agents\skills\melo-geo-video` 复制到 `%USERPROFILE%\.gemini\config\skills\melo-geo-video` 并标注本机工厂路径。)*

---

## 🎯 日常使用方式

安装完成后，在 Antigravity 中直接用自然语言提出需求即可：
- **全自动选题出片**：「帮我找今天的热点，出一条能发的 MELO 视频」
- **命题 / 素材创作**：「我想围绕 XXX 热点，做一条发小红书和抖音的视频和封面」
- **参考视频拆解沉淀**：「我看到一个很不错的视频形式，发你帮我完整看懂并沉淀成我们的新风格」
- **口述微调封面或卖点**：「封面字放大一点、换暖橙色，定稿后绑定到这个号以后一直用」/「把 MELO 最新上线的 XX 功能加进产品参考库」

### 核心能力概览
1. **动态账号档案 & 任意元素锁定**（`knowledge/accounts.json`）：按真实账号动态建档，支持绑定固定人物/角色、声线、场景、画风、定制封面审美、口头禅、BGM 等任意元素，锁定后长期自动沿用，除非再次提出修改。
2. **8 大平台防限流校验 + 30 天三联懒刷新**（`knowledge/platform-policies.json` & `knowledge/melo-truth.json`）：覆盖小红书、抖音、微信视频号、B站、YouTube、TikTok、Instagram Reels、X；自动匹配封面去营销规格与安全区、隔离站外引流词并提示勾选 AIGC 声明；每 30 天懒刷新一次「平台新规 + MELO 最新卖点建议 + 前沿模型动态」，平时零额外搜索开销。
3. **第一性原理 3 方案择优 + 精准可复现底座**（`knowledge/style-registry.json` & `references/video-deconstruct-protocol.md`）：每个形态将「视觉叙事内核」与「当前已验证脚本管线」解耦，既保证开箱准确调用，又不被旧工具路线绑死。
4. **配套封面与完整发布包**：自动产出 1080p 视频 + `.srt` 字幕 + 匹配视频审美与目标平台的封面 + 分平台 GEO 文案包。

---

## 📁 目录结构

| 路径 | 职责 |
| :--- | :--- |
| `.agents/skills/melo-geo-video/SKILL.md` | MELO GEO 视频工厂总控 Skill（v1.1） |
| `.agents/skills/melo-geo-video/references/video-deconstruct-protocol.md` | 参考视频原生看片解构与第一性原理 3 方案择优协议 |
| `.agents/skills/melo-geo-video/references/h3-guide.md` | 已验证低成本真人实拍参考手册（MiniMax H3 + Nano Banana + Seed-TTS 3.0） |
| `scripts/install-skill.sh` | 一键安装脚本（依赖 + `.env` + 注册 Antigravity 全局 Skill） |
| `knowledge/accounts.json` | 动态真实账号与任意锁定元素档案库 |
| `knowledge/melo-truth.json` | MELO 产品事实真值库（支持 30 天探鲜询问更新与随时口述自调） |
| `knowledge/platform-policies.json` | 8 大平台防限流规则与 30 天技术刷新锚点 |
| `knowledge/style-registry.json` | 12+ 视觉形态注册表（`visualCore` 与 `currentTestedPipeline` 解耦） |
| `scripts/` & `studio/src/` | 三圈热点雷达、配音/生图/视频流水线、Remotion 视频与封面渲染引擎 |
