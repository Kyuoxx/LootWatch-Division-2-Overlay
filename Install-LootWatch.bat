@echo off
setlocal EnableExtensions EnableDelayedExpansion

title LootWatch Windows Overlay - One-Click Build and Installer
cd /d "%~dp0"

echo ========================================================================
echo   LootWatch Windows Overlay - One-Click Build ^& Installer
echo ========================================================================
echo.

:: Verify Node.js / npm and Rust / Cargo are installed
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js was not found in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and run this script again.
    echo.
    pause
    exit /b 1
)

where cargo >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Rust / Cargo was not found in PATH.
    echo Please install Rust from https://rustup.rs/ ^(and Visual Studio C++ Build Tools^),
    echo then restart your PC and run this script again.
    echo.
    pause
    exit /b 1
)

:: ------------------------------------------------------------------------
:: STEP 1: Install Node dependencies
:: ------------------------------------------------------------------------
echo [1/3] Installing dependencies ^(npm install --legacy-peer-deps^)...
echo.
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Check the error output above.
    echo.
    pause
    exit /b 1
)
echo.

:: ------------------------------------------------------------------------
:: STEP 2: Compile Tauri NSIS Windows Setup Installer
:: ------------------------------------------------------------------------
echo [2/3] Building LootWatch NSIS Windows Installer ^(npm run tauri build^)...
echo       ^(First Rust release build may take several minutes.^)
echo.
call npm run tauri build
if errorlevel 1 (
    echo.
    echo [ERROR] Tauri build failed. Make sure Rust, Cargo, WebView2, and
    echo         Visual Studio C++ Build Tools are installed.
    echo.
    pause
    exit /b 1
)
echo.

:: ------------------------------------------------------------------------
:: STEP 3: Locate and launch the generated *-setup.exe NSIS installer
:: ------------------------------------------------------------------------
set "NSIS_DIR=%~dp0src-tauri\target\release\bundle\nsis"
set "SETUP_EXE="

for /f "delims=" %%F in ('dir /b /o-d "%NSIS_DIR%\*setup.exe" 2^>nul') do (
    if not defined SETUP_EXE set "SETUP_EXE=%NSIS_DIR%\%%F"
)

if not defined SETUP_EXE (
    echo [ERROR] Build finished, but no *-setup.exe installer was found in:
    echo         "%NSIS_DIR%"
    echo.
    pause
    exit /b 1
)

echo [3/3] Build complete! Launching LootWatch Windows Setup Installer:
echo       "!SETUP_EXE!"
echo.
echo       You can now pick your custom install folder in the setup wizard.
echo.

start "" "!SETUP_EXE!"
timeout /t 3 /nobreak >nul
exit /b 0
