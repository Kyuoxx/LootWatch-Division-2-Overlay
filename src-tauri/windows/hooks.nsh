; LootWatch NSIS Installer & Uninstaller Hooks
; Registers the lightweight LootWatchGameTrigger Windows Task Scheduler WMI watcher
; during install (zero RAM/CPU until TheDivision2.exe or TheDivision2_DX12.exe starts)
; and cleans up the task + background watchers completely on uninstall.

!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "Registering LootWatchGameTrigger for The Division 2 auto-launch..."
  nsExec::ExecToLog '"$INSTDIR\lootwatch-overlay.exe" --register-game-trigger'
  Pop $0
  DetailPrint "LootWatchGameTrigger registration exited with code: $0"
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  DetailPrint "Removing LootWatchGameTrigger and stopping background watchers..."
  nsExec::ExecToLog '"$INSTDIR\lootwatch-overlay.exe" --unregister-game-trigger'
  Pop $0
  nsExec::ExecToLog 'schtasks /Delete /TN "LootWatchGameTrigger" /F'
  Pop $0
!macroend
