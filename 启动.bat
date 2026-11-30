@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 算经千年
where node >nul 2>&1
if errorlevel 1 goto NONODE
node server\scripts\bootstrap.js
if errorlevel 1 goto FAIL
exit /b 0

:NONODE
echo.
echo [算经千年] 没有找到 Node.js。
echo 请先安装 Node.js 18 或更高版本，安装时勾选 Add to PATH。
echo 下载页面： https://nodejs.org/zh-cn
echo 安装完成后，关掉这个窗口，重新双击「启动.bat」。
echo.
pause
exit /b 1

:FAIL
echo.
echo [算经千年] 没有启动成功。请根据上面的中文说明处理，然后重新双击本文件。
echo.
pause
exit /b 1
