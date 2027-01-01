param(
  [Parameter(Mandatory = $true)]
  [string]$Version,
  [Parameter(Mandatory = $true)]
  [string]$NotesFile,
  [switch]$PreRelease
)

$ErrorActionPreference = 'Stop'

# Ensure GitHub Desktop's bundled git is available for gh CLI
$ghGit = 'C:\Users\Faden\AppData\Local\GitHubDesktop\app-3.7.2\resources\app\git\cmd'
if (Test-Path $ghGit) {
  $env:PATH = "$ghGit;$env:PATH"
}

Write-Host "==> Checking version parity for v$Version..." -ForegroundColor Cyan
$pkg = (Get-Content package.json -Raw | ConvertFrom-Json).version
$conf = (Get-Content src-tauri/tauri.conf.json -Raw | ConvertFrom-Json).version
$cargoMatch = (Select-String -Path src-tauri/Cargo.toml -Pattern '^version\s*=\s*"([^"]+)"').Matches[0].Groups[1].Value
$updMatch = (Select-String -Path src/lib/appUpdater.ts -Pattern "APP_FALLBACK_VERSION\s*=\s*'([^']+)'").Matches[0].Groups[1].Value

foreach ($entry in @(
  @{ name = 'package.json'; val = $pkg },
  @{ name = 'src-tauri/tauri.conf.json'; val = $conf },
  @{ name = 'src-tauri/Cargo.toml'; val = $cargoMatch },
  @{ name = 'src/lib/appUpdater.ts'; val = $updMatch }
)) {
  if ($entry.val -ne $Version) {
    throw "Version mismatch in $($entry.name): expected $Version, found $($entry.val)"
  }
}

Write-Host "==> Running npm run lint..." -ForegroundColor Cyan
npm run lint
if ($LASTEXITCODE -ne 0) { throw "npm run lint failed" }

Write-Host "==> Building pure-Rust game watcher (lootwatch-watcher.exe)..." -ForegroundColor Cyan
cargo build --release --manifest-path src-tauri/Cargo.toml --bin lootwatch-watcher
if ($LASTEXITCODE -ne 0) { throw "lootwatch-watcher build failed" }

Write-Host "==> Building signed Tauri release installers..." -ForegroundColor Cyan
$keyPath = "$env:USERPROFILE\.tauri\lootwatch.key"
if (-not (Test-Path $keyPath)) { throw "Signing key not found at $keyPath" }
$env:TAURI_SIGNING_PRIVATE_KEY = [System.IO.File]::ReadAllText($keyPath)
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = ''
if ($PreRelease) {
  npx tauri build --bundles nsis
} else {
  npm run tauri:build:release
}
if ($LASTEXITCODE -ne 0) { throw "tauri build failed" }

$nsisPath = "src-tauri\target\release\bundle\nsis\LootWatch_${Version}_x64-setup.exe"
$nsisSigPath = "$nsisPath.sig"
$msiPath = "src-tauri\target\release\bundle\msi\LootWatch_${Version}_x64_en-US.msi"
$msiSigPath = "$msiPath.sig"

$requiredArtifacts = @($nsisPath, $nsisSigPath)
if (-not $PreRelease) { $requiredArtifacts += @($msiPath, $msiSigPath) }
foreach ($p in $requiredArtifacts) {
  if (-not (Test-Path $p)) { throw "Missing build artifact: $p" }
}

Write-Host "==> Generating strict UTF-8 (no BOM) latest.json..." -ForegroundColor Cyan
$sigContent = ([System.IO.File]::ReadAllText((Resolve-Path $nsisSigPath).Path)).Trim()
$notesText = [System.IO.File]::ReadAllText((Resolve-Path $NotesFile).Path)
$pubDate = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')

$latestObj = [ordered]@{
  version = $Version
  notes = $notesText
  pub_date = $pubDate
  platforms = [ordered]@{
    'windows-x86_64' = [ordered]@{
      signature = $sigContent
      url = "https://github.com/Kyuoxx/LootWatch-Division-2-Overlay/releases/download/v${Version}/LootWatch_${Version}_x64-setup.exe"
    }
  }
}

$tmpDir = Join-Path $env:TEMP "lootwatch-release-$Version"
New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null
$latestJsonPath = Join-Path $tmpDir 'latest.json'
[System.IO.File]::WriteAllText($latestJsonPath, ($latestObj | ConvertTo-Json -Depth 5), [System.Text.UTF8Encoding]::new($false))

$bytes = [System.IO.File]::ReadAllBytes($latestJsonPath)
if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
  throw 'BOM detected in latest.json — aborting!'
}
Write-Host ("    latest.json verified no-BOM (first byte: 0x{0:X2})" -f $bytes[0]) -ForegroundColor Green

Write-Host "==> Publishing GitHub Release v$Version..." -ForegroundColor Cyan
$ghArgs = @(
  'release', 'create', "v$Version",
  $latestJsonPath,
  $nsisPath,
  $nsisSigPath
)
if (-not $PreRelease) {
  $ghArgs += @($msiPath, $msiSigPath)
}
$ghArgs += @('--title', "LootWatch v$Version", '--notes-file', $NotesFile)
# Always mark as --latest so GitHub's /releases/latest/download/latest.json points
# to the active release (GitHub skips --prerelease on /releases/latest/).
$ghArgs += '--latest'
& gh @ghArgs

if ($LASTEXITCODE -ne 0) { throw "gh release create failed" }
Write-Host "==> Successfully published LootWatch v$Version!" -ForegroundColor Green
