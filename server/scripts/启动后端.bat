@echo off
chcp 65001 >nul
echo ===========================================
echo   高校智慧就业服务平台 - 后端启动
echo ===========================================
echo.

cd /d "%~dp0.."

echo [1/3] 检查环境变量配置...
if not exist server\.env (
    echo ❌ 错误: server\.env 文件不存在
    echo    请确保 Supabase 配置已填写
    pause
    exit /b 1
)

echo [2/3] 检查数据库连接...
cd server
node -e "const {createClient} = require('@supabase/supabase-js'); require('dotenv').config(); const url=process.env.SUPABASE_URL; const key=process.env.SUPABASE_ANON_KEY; if(!url||!key||url.includes('your-project')){console.error('❌ 请先配置 server\.env 中的 SUPABASE_URL 和 SUPABASE_ANON_KEY');process.exit(1);} console.log('✅ Supabase 配置正确');" 
if errorlevel 1 (
    echo ❌ 数据库配置检查失败
    pause
    exit /b 1
)

echo.
echo [3/3] 启动后端服务...
echo    端口: http://localhost:3000
echo    按 Ctrl+C 停止服务
echo.
echo ===========================================
echo.

cd server
start cmd /k "nest start --watch"
