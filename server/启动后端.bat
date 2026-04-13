@echo off
title 高校就业平台后端服务
color 0A
echo ==========================================
echo   高校智慧就业服务平台 - 后端服务启动中
echo ==========================================
echo.
cd /d "%~dp0.."
echo 当前目录: %CD%
echo.
echo 正在启动服务 (端口 3000)...
echo.
npm run dev
pause
