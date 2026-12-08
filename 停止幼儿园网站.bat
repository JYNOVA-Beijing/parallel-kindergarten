@echo off
chcp 65001 >nul
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":5180" ^| findstr "LISTENING"') do taskkill /PID %%p /F >nul 2>&1
echo 平行智能幼儿园网站已停止。
timeout /t 2 /nobreak >nul
