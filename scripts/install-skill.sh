#!/usr/bin/env bash
set -euo pipefail

FACTORY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GLOBAL_SKILL_DIR="${HOME}/.gemini/config/skills/melo-geo-video"

echo "🚀 开始安装 MELO GEO 视频工厂 Skill（工厂目录: ${FACTORY_DIR}）..."

# 1. 安装 Node 依赖
if [ ! -d "${FACTORY_DIR}/node_modules" ]; then
  echo "📦 正在安装 Node 依赖 (npm install)..."
  (cd "${FACTORY_DIR}" && npm install)
else
  echo "✅ Node 依赖已就绪"
fi

# 2. 准备本地 .env（绝不覆盖已有配置）
if [ ! -f "${FACTORY_DIR}/.env" ] && [ -f "${FACTORY_DIR}/.env.example" ]; then
  cp "${FACTORY_DIR}/.env.example" "${FACTORY_DIR}/.env"
  echo "📝 已生成本地配置文件: ${FACTORY_DIR}/.env"
else
  echo "✅ 本地 .env 配置文件已存在"
fi

# 3. 注册为 Antigravity 全局 Skill（在任意聊天窗口都能直接呼出，且自动定位工厂目录）
mkdir -p "${GLOBAL_SKILL_DIR}/references"
cp -R "${FACTORY_DIR}/.agents/skills/melo-geo-video/references/." "${GLOBAL_SKILL_DIR}/references/"

# 注入本机工厂绝对目录，确保在任意工作区触发 Skill 时都能找到 scripts/、knowledge/、studio/
awk -v dir="${FACTORY_DIR}" '
  /^# MELO / && !done {
    print $0
    print ""
    print "> **本机视频工厂绝对目录（全局呼出时请在此目录执行所有脚本并读写 knowledge/ 与 studio/）**：`" dir "`"
    done = 1
    next
  }
  { print $0 }
' "${FACTORY_DIR}/.agents/skills/melo-geo-video/SKILL.md" > "${GLOBAL_SKILL_DIR}/SKILL.md"

echo "✅ 已注册 Antigravity 全局 Skill: ${GLOBAL_SKILL_DIR}/SKILL.md"

# 4. 环境体检（node / ffmpeg / Chrome）
echo ""
echo "🔍 本机运行环境体检："
if command -v node >/dev/null 2>&1; then
  echo "  ✅ Node.js: $(node -v)"
else
  echo "  ❌ 未检测到 Node.js（请先安装 Node.js >= 20）"
fi

if command -v ffmpeg >/dev/null 2>&1; then
  echo "  ✅ ffmpeg: 已安装"
else
  echo "  ⚠️  未检测到 ffmpeg（macOS 可运行 brew install ffmpeg 安装）"
fi

if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] || command -v google-chrome >/dev/null 2>&1 || command -v chromium >/dev/null 2>&1; then
  echo "  ✅ Chrome / Chromium: 已安装"
else
  echo "  ⚠️  未检测到 Chrome（Remotion 渲染视频和封面需要安装 Chrome）"
fi

echo ""
echo "🎉 安装完成！"
echo "👉 下一步准备（仅需一次）："
echo "   1. 把团队提供的 LITEGEN_BASE_URL / LITEGEN_API_KEY（以及可选的定制配乐 TTAPI_BASE_URL / TTAPI_KEY）填入 ${FACTORY_DIR}/.env"
echo "   2. 运营同学请在 ego-browser 里登录一次 https://h.51melo.com/ 保持登录态——后续需要「MELO 真实原声试听」时，AI 即可自动在网页端现写现下 100% 真实 MELO 成品，无需手工操作！"
echo "   准备就绪后，在 Antigravity 任意对话窗口直接说「帮我做一条 MELO GEO 视频」即可使用！"
