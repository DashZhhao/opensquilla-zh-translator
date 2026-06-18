#!/usr/bin/env bash
# =============================================================================
# OpenSquilla 中文翻译自动补丁脚本
# 用途: 升级后自动将 zh-CN.js 注入到 OpenSquilla Gateway
# 原理: 每次启动前检查 index.html，如果缺少注入则自动补上
# =============================================================================
set -euo pipefail

SRC_JS="$HOME/.opensquilla/zh-CN.js"

# 查找 OpenSquilla 安装目录
SITE_PKG=$(find /home/dash/.local/share/uv/tools/opensquilla -name "site-packages" -type d 2>/dev/null | head -1)
# 没有安装 opensquilla
if [ -z "$SITE_PKG" ]; then
    exit 0
fi

INDEX_HTML="$SITE_PKG/opensquilla/gateway/templates/index.html"
ZH_JS_DST="$SITE_PKG/opensquilla/gateway/static/js/zh-CN.js"

# 检查源文件是否存在
[ ! -f "$SRC_JS" ] && echo "[zh-CN] ERROR: $SRC_JS not found" && exit 1
if [ ! -f "$INDEX_HTML" ]; then
    echo "[zh-CN] WARN: index.html not found at $INDEX_HTML, skipping"
    exit 0
fi

# 检查是否已经打过补丁
if grep -q 'zh-CN.js' "$INDEX_HTML" 2>/dev/null; then
    # 已打补丁，每次都同步最新的 zh-CN.js（带新逻辑/方块签名/调试层）
    if [ -f "$SRC_JS" ]; then
        if ! cmp -s "$SRC_JS" "$ZH_JS_DST" 2>/dev/null; then
            echo "[zh-CN] Updating zh-CN.js ($(stat -c%s "$SRC_JS") bytes)..."
            cp "$SRC_JS" "$ZH_JS_DST"
        fi
    else
        echo "[zh-CN] WARN: $SRC_JS not found, leaving package copy untouched"
    fi
else
    echo "[zh-CN] Applying Chinese translation patch..."
    cp "$SRC_JS" "$ZH_JS_DST"
    # 在最后一个 </head> 前插入 script 标签
    sed -i 's|</head>|    <script src="{{ base_path }}/static/js/zh-CN.js?v={{ version }}"></script>\n</head>|' "$INDEX_HTML"
    echo "[zh-CN] Patch applied successfully"
fi
