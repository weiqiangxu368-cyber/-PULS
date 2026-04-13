@echo off
chcp 65001 >nul
title 高校就业平台后端服务

echo ==========================================
echo   高校智慧就业服务平台 - 后端服务启动中
echo ==========================================
echo.

cd /d "%~dp0.."
echo 当前目录: %CD%
echo.

echo [1/3] 正在构建后端...
call pnpm build:server
if %errorlevel% neq 0 (
    echo 构建失败，请检查错误信息
    pause
    exit /b 1
)

echo.
echo [2/3] 正在启动服务 (端口 3000)...
echo 请保持此窗口打开...
echo.

cd /d "%~dp0"
node dist\src\main.js

echo.
echo 服务已停止
pause
