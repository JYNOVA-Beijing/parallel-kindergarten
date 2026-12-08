@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "平行智能幼儿园" /min node server.cjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:5180/
