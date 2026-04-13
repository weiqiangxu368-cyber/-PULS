#!/bin/bash
# 稳定的服务启动脚本

set -e

cd /workspace/projects

LOG_FILE="/tmp/stable-start.log"
log() {
  echo "[$(date '+%H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# 1. 停止所有相关进程
log "🛑 停止所有服务..."
pkill -9 -f "static-server" 2>/dev/null || true
pkill -9 -f "nest start" 2>/dev/null || true
pkill -9 -f "watchdog" 2>/dev/null || true
pkill -9 -f "taro build" 2>/dev/null || true
pkill -9 -f "vite" 2>/dev/null || true

sleep 2

# 2. 清理端口占用
log "🧹 清理端口占用..."
for port in 5000 3000; do
  PID=$(lsof -ti:$port 2>/dev/null || echo "")
  if [ -n "$PID" ]; then
    log "  清理端口 $port (PID: $PID)"
    kill -9 $PID 2>/dev/null || true
  fi
done

sleep 2

# 3. 检查端口是否释放
if lsof -i:5000 > /dev/null 2>&1 || lsof -i:3000 > /dev/null 2>&1; then
  log "❌ 端口仍被占用，强制清理..."
  fuser -k 5000/tcp 2>/dev/null || true
  fuser -k 3000/tcp 2>/dev/null || true
  sleep 2
fi

log "✅ 端口已释放"

# 4. 检查构建产物
if [ ! -f "dist-web/index.html" ]; then
  log "📦 构建产物不存在，开始构建..."
  pnpm build:web >> "$LOG_FILE" 2>&1
  log "✅ 构建完成"
else
  log "✅ 构建产物已存在"
fi

# 5. 启动后端服务
log "🚀 启动后端服务..."
nohup pnpm dev:server > /tmp/server.log 2>&1 &
SERVER_PID=$!
log "  后端服务已启动 (PID: $SERVER_PID)"

# 6. 启动前端静态服务器
log "🌐 启动前端服务..."
nohup node scripts/static-server.js > /tmp/static-server.log 2>&1 &
STATIC_PID=$!
log "  前端服务已启动 (PID: $STATIC_PID)"

# 7. 等待服务启动
log "⏳ 等待服务启动..."
sleep 8

# 8. 验证服务
log "🔍 验证服务状态..."

FRONTEND_OK=false
BACKEND_OK=false

# 测试前端
if curl -s --max-time 3 http://localhost:5000 > /dev/null 2>&1; then
  FRONTEND_OK=true
  log "  ✅ 前端服务正常"
else
  log "  ❌ 前端服务异常"
fi

# 测试后端
if curl -s --max-time 3 http://localhost:3000 > /dev/null 2>&1; then
  BACKEND_OK=true
  log "  ✅ 后端服务正常"
else
  log "  ❌ 后端服务异常"
fi

# 9. 启动监控脚本（后台运行，不输出日志）
if [ "$FRONTEND_OK" = true ] && [ "$BACKEND_OK" = true ]; then
  log "👀 启动服务监控..."
  nohup bash scripts/service-watchdog.sh > /dev/null 2>&1 &
  WATCHDOG_PID=$!
  log "  监控已启动 (PID: $WATCHDOG_PID)"
fi

# 10. 输出结果
echo ""
echo "======================================"
if [ "$FRONTEND_OK" = true ] && [ "$BACKEND_OK" = true ]; then
  echo "✅ 服务启动成功！"
  echo ""
  echo "🌐 访问地址："
  echo "  前端: http://localhost:5000"
  echo "  后端: http://localhost:3000"
  echo ""
  echo "📝 日志文件："
  echo "  前端: /tmp/static-server.log"
  echo "  后端: /tmp/server.log"
  echo "  监控: /tmp/service-watchdog.log"
  echo ""
  echo "🛑 停止服务: pkill -f 'static-server|nest|watchdog'"
else
  echo "❌ 服务启动失败！"
  echo ""
  echo "请查看日志："
  echo "  tail -50 /tmp/stable-start.log"
fi
echo "======================================"
