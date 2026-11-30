#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
    echo ""
    echo "[算经千年] 没有找到 Node.js。"
    echo "请先安装 Node.js 18 或更高版本：https://nodejs.org/zh-cn"
    echo "安装完成后重新执行 sh 启动.sh"
    echo ""
    exit 1
fi
exec node server/scripts/bootstrap.js
