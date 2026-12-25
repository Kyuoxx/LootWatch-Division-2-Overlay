; LootWatch NSIS Installer & Uninstaller Hooks
; Legacy VBS/WMI watcher removed to prevent Windows Defender heuristic false positives.
; Standard startup is handled cleanly by tauri-plugin-autostart when enabled by the user.

!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "Installing LootWatch..."
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  Delete "$LOCALAPPDATA\LootWatch\LootWatchWatcher.vbs"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.ps1"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.vbs"
  Delete "$LOCALAPPDATA\LootWatch\lootwatch-game-trigger.xml"
!macroend
