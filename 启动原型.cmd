@echo off
setlocal
chcp 65001 >nul
title Lexiroom English Room
cd /d "%~dp0"
if errorlevel 1 goto failed
set "LEXIROOM_NODE=%ProgramFiles%\nodejs\node.exe"
if not exist "%LEXIROOM_NODE%" set "LEXIROOM_NODE=node"
"%LEXIROOM_NODE%" serve.mjs --open
if errorlevel 1 goto failed
echo.
echo 启动成功，本地地址：http://localhost:8790/
echo 服务已在其他窗口运行时，此窗口可以关闭。
pause
exit /b 0
:failed
echo.
echo 启动失败，请保留本窗口的错误信息。
echo 请确认已安装 Node.js，并且 worldroom 文件夹存在。
pause
exit /b 1
