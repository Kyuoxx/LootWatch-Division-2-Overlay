; LootWatch NSIS Installer & Uninstaller Hooks
; Legacy VBS/WMI watcher removed to prevent Windows Defender heuristic false positives.
; Standard startup is handled cleanly by tauri-plugin-autostart when enabled by the user.

!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "Configuring LootWatch lightweight game watcher..."
  ; Remove dead legacy VBS watcher entry if present
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatchGameWatcher"
  ; Pin Windows Startup to the pure-Rust background watcher (zero WebView2, near-0 MB RAM)
  ; so LootWatch closes cleanly on game exit AND reopens on every Division 2 launch.
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatch" '"$INSTDIR\lootwatch-watcher.exe"'
  ; Start watcher immediately after install/update so the very next game launch is caught.
  Exec '"$INSTDIR\lootwatch-watcher.exe"'
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatchGameWatcher"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatch"
  Delete "$LOCALAPPDATA\LootWatch\LootWatchWatcher.vbs"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.ps1"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.vbs"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.xml"
!macroend
