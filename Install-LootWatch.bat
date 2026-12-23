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
echo [1/4] Installing dependencies ^(npm install --legacy-peer-deps^)...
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
echo [2/4] Building LootWatch NSIS Windows Installer ^(npm run tauri build^)...
echo       ^(First Rust release build may take several minutes.^)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p='C:\Users\Faden\.tauri\lootwatch.key.pub'; if(-not (Test-Path $p)){$alt=Join-Path $env:USERPROFILE '.tauri\lootwatch.key.pub'; if(Test-Path $alt){$p=$alt}}; if(Test-Path $p){$k=(Get-Content -Raw -Path $p).Trim(); if($k){$cPath=(Resolve-Path 'src-tauri\tauri.conf.json').Path; $c=Get-Content -Raw -Path $cPath | ConvertFrom-Json; $c.plugins.updater.pubkey=$k; $json=($c | ConvertTo-Json -Depth 16)+[Environment]::NewLine; [System.IO.File]::WriteAllText($cPath,$json,(New-Object System.Text.UTF8Encoding $false)); Write-Host '[OK] Verified updater pubkey in src-tauri\tauri.conf.json'}}"
set "SIGNING_KEY_FILE=C:\Users\Faden\.tauri\lootwatch.key"
if not exist "!SIGNING_KEY_FILE!" (
    if exist "%USERPROFILE%\.tauri\lootwatch.key" set "SIGNING_KEY_FILE=%USERPROFILE%\.tauri\lootwatch.key"
)
if exist "!SIGNING_KEY_FILE!" (
    set "TAURI_SIGNING_PRIVATE_KEY_PATH=!SIGNING_KEY_FILE!"
    set "TAURI_SIGNING_PRIVATE_KEY_PASSWORD="
    for /f "usebackq delims=" %%K in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "(Get-Content -Raw -Path '!SIGNING_KEY_FILE!').Trim()"`) do (
        set "TAURI_SIGNING_PRIVATE_KEY=%%K"
    )
    echo [OK] Loaded signing key from !SIGNING_KEY_FILE! ^(blank password^)
)
call npm run tauri build
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Tauri build failed. Make sure Rust, Cargo, WebView2, and
    echo         Visual Studio C++ Build Tools are installed.
    echo.
    pause
    exit /b 1
)
echo.

:: ------------------------------------------------------------------------
:: STEP 3: Generate GitHub Releases latest.json updater manifest
:: ------------------------------------------------------------------------
set "NSIS_DIR=%~dp0src-tauri\target\release\bundle\nsis"
echo [3/4] Generating GitHub Releases updater manifest ^(latest.json^)...
echo.
node -e "const fs=require('fs'),path=require('path'); const pkg=JSON.parse(fs.readFileSync('package.json','utf8')); const ver=String(pkg.version||'').trim(); if(ver===''){console.error('[WARN] Missing version in package.json.'); process.exit(2);} let repo='https://github.com/Kyuox/LootWatch'; try{const tc=JSON.parse(fs.readFileSync(path.join('src-tauri','tauri.conf.json'),'utf8')); const ep=(tc.plugins&&tc.plugins.updater&&tc.plugins.updater.endpoints&&tc.plugins.updater.endpoints[0])||''; const m=ep.match(/^(https:\/\/github\.com\/[^/]+\/[^/]+)\/releases\//i); if(m){repo=m[1];}}catch(e){} const nsis=path.join('src-tauri','target','release','bundle','nsis'); if(fs.existsSync(nsis)===false){console.error('[WARN] NSIS directory not found.'); process.exit(2);} const sigs=fs.readdirSync(nsis).filter(f=>f.toLowerCase().endsWith('.sig')).map(f=>({name:f,mtime:fs.statSync(path.join(nsis,f)).mtimeMs})).sort((a,b)=>(b.name.includes('_'+ver+'_')?1:0)-(a.name.includes('_'+ver+'_')?1:0)||b.mtime-a.mtime); if(sigs.length===0){console.error('[WARN] No .sig file found in '+nsis+' (set TAURI_SIGNING_PRIVATE_KEY before building to generate latest.json).'); process.exit(2);} const sigName=sigs[0].name; const sig=fs.readFileSync(path.join(nsis,sigName),'utf8').trim(); if(sig===''){console.error('[WARN] Signature file is empty: '+sigName); process.exit(2);} const exeName=sigName.replace(/\.sig$/i,''); const manifest={version:ver,notes:'LootWatch v'+ver+' Windows release',pub_date:new Date().toISOString().replace(/\.\d{3}Z$/,'Z'),platforms:{'windows-x86_64':{signature:sig,url:repo+'/releases/download/v'+ver+'/'+encodeURIComponent(exeName)}}}; const outPath=path.join(nsis,'latest.json'); fs.writeFileSync(outPath,JSON.stringify(manifest,null,2)+'\n','utf8'); console.log('[OK] Wrote '+outPath+' for '+exeName+' (v'+ver+')');"
echo.

:: ------------------------------------------------------------------------
:: STEP 4: Locate and launch the generated *-setup.exe NSIS installer
:: ------------------------------------------------------------------------
set "SETUP_EXE="

for /f "delims=" %%F in ('dir /b /o-d "%NSIS_DIR%\*-setup.exe" 2^>nul') do (
    if not defined SETUP_EXE set "SETUP_EXE=%NSIS_DIR%\%%F"
)

if not defined SETUP_EXE (
    echo [ERROR] Build finished, but no *-setup.exe installer was found in:
    echo         "%NSIS_DIR%"
    echo.
    pause
    exit /b 1
)

echo [4/4] Build complete! Launching LootWatch Windows Setup Installer:
echo       "!SETUP_EXE!"
echo.
echo       You can now pick your custom install folder in the setup wizard.
echo.

start "" "!SETUP_EXE!"
timeout /t 3 /nobreak >nul
exit /b 0
