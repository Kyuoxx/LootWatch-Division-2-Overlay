@echo off
setlocal enabledelayedexpansion

echo ============================================================
echo   LootWatch Windows Overlay — Debug EXE Builder
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed. Install Node.js LTS from https://nodejs.org/
  pause
  exit /b 1
)

where cargo >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Rust / Cargo is not installed. Install Rustup from https://rustup.rs/
  echo         (Also make sure "Desktop development with C++" is installed in Visual Studio Build Tools.)
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Installing npm dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
) else (
  echo [1/3] node_modules found — skipping npm install.
)

echo.
echo [2/3] Building LootWatch Debug EXE (includes DevTools + console logs)...
call npm run tauri:build:debug
if errorlevel 1 (
  echo.
  echo [ERROR] Tauri debug build failed. Check the Rust/Vite output above.
  pause
  exit /b 1
)

set "SRC_EXE=src-tauri\target\debug\lootwatch-overlay.exe"
if not exist "%SRC_EXE%" (
  echo [ERROR] Expected debug executable not found at %SRC_EXE%
  pause
  exit /b 1
)

if not exist "debug-build" mkdir "debug-build"
copy /Y "%SRC_EXE%" "debug-build\LootWatch-Debug.exe" >nul

echo.
echo [3/3] SUCCESS! Debug EXE ready for testing:
echo       %CD%\debug-build\LootWatch-Debug.exe
echo.
explorer "debug-build"
pause
