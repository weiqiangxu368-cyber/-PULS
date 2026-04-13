#!/bin/bash
# 快速启动脚本 - 使用静态文件服务器

echo "🚀 启动高校就业服务平台..."

# 停止旧服务
echo "1️⃣  停止旧服务..."
pkill -9 -f "static-server" 2>/dev/null || true
pkill -9 -f "nest start" 2>/dev/null || true
sleep 2

# 检查是否需要重新构建
if [ ! -f "dist-web/index.html" ]; then
  echo "2️⃣  构建前端..."
  pnpm build:web
else
  echo "2️⃣  使用现有构建产物"
fi

# 启动后端服务
echo "3️⃣  启动后端服务..."
nohup pnpm dev:server > /tmp/server.log 2>&1 &

# 启动前端静态服务器
echo "4️⃣  启动前端服务..."
node scripts/static-server.js > /tmp/static-server.log 2>&1 &

# 等待服务启动
sleep 5

# 检查服务状态
echo ""
echo "✅ 服务启动完成！"
echo ""
echo "🌐 访问地址："
echo "  前端: http://localhost:5000"
echo "  后端: http://localhost:3000"
echo ""
echo "📝 日志文件："
echo "  前端: /tmp/static-server.log"
echo "  后端: /tmp/server.log"
echo ""
echo "停止服务: pkill -f 'static-server|nest start'"
