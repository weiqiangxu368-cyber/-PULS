#!/bin/bash
# 服务健康检查和自动重启脚本

LOG_FILE="/tmp/service-watchdog.log"
MAX_RESTART_COUNT=3
RESTART_COUNT_FILE="/tmp/service-restart-count"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"
}

# 检查前端服务
check_frontend() {
  if curl -s --max-time 2 http://localhost:5000 > /dev/null 2>&1; then
    return 0
  else
    return 1
  fi
}

# 检查后端服务
check_backend() {
  if curl -s --max-time 2 http://localhost:3000/api/health > /dev/null 2>&1; then
    return 0
  else
    return 1
  fi
}

# 重启前端服务
restart_frontend() {
  log "重启前端服务..."
  pkill -9 -f "static-server" 2>/dev/null || true
  sleep 1
  cd /workspace/projects
  
  # 检查构建产物是否存在
  if [ ! -f "dist-web/index.html" ]; then
    log "构建产物不存在，重新构建..."
    pnpm build:web >> "$LOG_FILE" 2>&1
  fi
  
  node scripts/static-server.js > /tmp/static-server.log 2>&1 &
  log "前端服务已重启 (PID: $!)"
}

# 重启后端服务
restart_backend() {
  log "重启后端服务..."
  pkill -9 -f "nest start" 2>/dev/null || true
  sleep 1
  cd /workspace/projects
  pnpm dev:server > /tmp/server.log 2>&1 &
  log "后端服务已启动"
}

# 获取重启次数
get_restart_count() {
  if [ -f "$RESTART_COUNT_FILE" ]; then
    # 如果文件超过1小时，重置计数
    if [ $(($(date +%s) - $(stat -c %Y "$RESTART_COUNT_FILE" 2>/dev/null || echo 0))) -gt 3600 ]; then
      echo 0 > "$RESTART_COUNT_FILE"
      echo 0
    else
      cat "$RESTART_COUNT_FILE"
    fi
  else
    echo 0
  fi
}

# 增加重启次数
increment_restart_count() {
  local count=$(get_restart_count)
  echo $((count + 1)) > "$RESTART_COUNT_FILE"
}

# 主循环
log "===== 服务监控启动 ====="

while true; do
  RESTART_COUNT=$(get_restart_count)
  
  if [ "$RESTART_COUNT" -ge "$MAX_RESTART_COUNT" ]; then
    log "警告: 重启次数过多，暂停自动重启"
    sleep 300
    echo 0 > "$RESTART_COUNT_FILE"
    continue
  fi
  
  # 检查前端
  if ! check_frontend; then
    log "前端服务异常，尝试重启..."
    restart_frontend
    increment_restart_count
    sleep 5
  fi
  
  # 检查后端
  if ! check_backend; then
    log "后端服务异常，尝试重启..."
    restart_backend
    increment_restart_count
    sleep 5
  fi
  
  # 每10秒检查一次
  sleep 10
done
