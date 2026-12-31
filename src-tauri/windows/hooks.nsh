; LootWatch NSIS Installer & Uninstaller Hooks
; Legacy VBS/WMI watcher removed to prevent Windows Defender heuristic false positives.
; Standard startup is handled cleanly by tauri-plugin-autostart when enabled by the user.

!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "Configuring LootWatch lightweight game watcher..."
  ; Remove dead legacy VBS watcher entry if present
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatchGameWatcher"
  ; Pin Windows Startup to the overlay exe --wait-for-game (auto-updated cleanly every patch)
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatch" '"$INSTDIR\lootwatch-overlay.exe" --wait-for-game'
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatchGameWatcher"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "LootWatch"
  Delete "$LOCALAPPDATA\LootWatch\LootWatchWatcher.vbs"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.ps1"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.vbs"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.xml"
!macroend
