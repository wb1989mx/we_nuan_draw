@echo off
chcp 936 >nul
title 暖暖画室 启动器
cd /d "%~dp0"

echo.
echo   暖暖画室 - 本地预览启动器
echo   ==================================
echo.

set PORT=8000
set URL=http://localhost:%PORT%/

netstat -ano | findstr ":%PORT% " >nul 2>nul
if %errorlevel%==0 (
  echo   画室已经在运行，正在打开页面...
  start "" "%URL%"
  timeout /t 2 >nul
  exit /b 0
)

echo   正在找 Python...
set PYEXE=
if exist "C:\Users\win\.workbuddy\binaries\python\versions\3.13.12\python.exe" set PYEXE="C:\Users\win\.workbuddy\binaries\python\versions\3.13.12\python.exe"
if "%PYEXE%"=="" (
  where python >nul 2>nul
  if %errorlevel%==0 set PYEXE=python
)
if "%PYEXE%"=="" (
  echo.
  echo   没找到 Python，启动不了本地预览。
  echo   可以先用浏览器直接打开 index.html 画画；
  echo   直接打开也能画，只是不能安装到 iPad 主屏幕。
  echo.
  pause
  exit /b 1
)

echo   使用: %PYEXE%
echo   正在启动本地画室...
start "暖暖画室服务（这个窗口别关）" /min %PYEXE% -m http.server %PORT% --bind 127.0.0.1

echo   2 秒后自动打开浏览器...
timeout /t 2 >nul
start "" "%URL%"

echo.
echo   哪个黑窗口能关？
echo   - 标题「暖暖画室服务（这个窗口别关）」：不能关，关了画室就停。
echo   - 当前这个启动窗口：可以关。
echo.
timeout /t 8 >nul
exit /b 0
