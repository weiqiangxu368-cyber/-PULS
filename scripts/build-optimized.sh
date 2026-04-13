#!/bin/bash
# 快速构建脚本 - 只构建需要的平台

echo "🚀 快速构建工具"
echo "=================="
echo ""
echo "请选择要构建的平台："
echo "1) 仅 H5 (最快，约 40s)"
echo "2) 仅微信小程序 (约 45s)"
echo "3) H5 + 微信小程序 (约 60s)"
echo "4) 完整构建 (所有平台，约 80s)"
echo "5) 仅验证 (lint + tsc，约 15s)"
echo ""
read -p "请输入选项 [1-5]: " choice

case $choice in
  1)
    echo "📦 开始构建 H5 版本..."
    pnpm validate && pnpm build:web && pnpm build:server
    ;;
  2)
    echo "📦 开始构建微信小程序版本..."
    pnpm validate && pnpm build:weapp && pnpm build:server
    ;;
  3)
    echo "📦 开始构建 H5 + 微信小程序..."
    pnpm validate && pnpm build:web && pnpm build:weapp && pnpm build:server
    ;;
  4)
    echo "📦 开始完整构建..."
    pnpm build
    ;;
  5)
    echo "🔍 仅运行验证检查..."
    pnpm validate
    ;;
  *)
    echo "❌ 无效选项"
    exit 1
    ;;
esac

echo ""
echo "✅ 构建完成！"
