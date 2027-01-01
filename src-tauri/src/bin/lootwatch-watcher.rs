#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! Ultra-lightweight pure-Rust background watcher for LootWatch By Kyuox.
//! Zero WebView2, zero tray icon, near-0 MB RAM.
//! Watches for `TheDivision2.exe` / `TheDivision2_DX12.exe` and launches
//! `lootwatch-overlay.exe --wait-for-game` on every game start so the main
//! overlay can close completely when the game exits and still reopen every time.

use std::path::PathBuf;
use std::process::Command;
use std::thread;
use std::time::Duration;
use sysinfo::{ProcessRefreshKind, ProcessesToUpdate, System};

fn division2_pid(sys: &mut System) -> Option<u32> {
    sys.refresh_processes_specifics(
        ProcessesToUpdate::All,
        true,
        ProcessRefreshKind::nothing(),
    );
    sys.processes()
        .iter()
        .find(|(_, p)| {
            let name = p.name().to_string_lossy().to_lowercase();
            name == "thedivision2.exe"
                || name == "thedivision2_dx12.exe"
                || name == "thedivision2"
                || name == "thedivision2_dx12"
        })
        .map(|(pid, _)| pid.as_u32())
}

fn is_overlay_running(sys: &System) -> bool {
    sys.processes().values().any(|p| {
        let name = p.name().to_string_lossy().to_lowercase();
        name == "lootwatch-overlay.exe" || name == "lootwatch-overlay"
    })
}

fn overlay_exe_path() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?;
    let dir = exe.parent()?;
    let candidate = dir.join("lootwatch-overlay.exe");
    if candidate.exists() {
        return Some(candidate);
    }
    let parent_candidate = dir.parent()?.join("lootwatch-overlay.exe");
    if parent_candidate.exists() {
        return Some(parent_candidate);
    }
    None
}

fn another_watcher_running(sys: &mut System) -> bool {
    let my_pid = sysinfo::get_current_pid().ok();
    sys.refresh_processes_specifics(
        ProcessesToUpdate::All,
        true,
        ProcessRefreshKind::nothing(),
    );
    sys.processes().iter().any(|(pid, p)| {
        if Some(*pid) == my_pid {
            return false;
        }
        let name = p.name().to_string_lossy().to_lowercase();
        name == "lootwatch-watcher.exe" || name == "lootwatch-watcher"
    })
}

fn is_installer_running(sys: &System) -> bool {
    sys.processes().values().any(|p| {
        let name = p.name().to_string_lossy().to_lowercase();
        name.starts_with("lootwatch_") && name.contains("setup")
    })
}

fn main() {
    let mut sys = System::new();
    // Single-instance guard: exit immediately if another watcher is already running
    // (prevents duplicate watchers after NSIS updates or restarts).
    if another_watcher_running(&mut sys) {
        return;
    }
    let mut last_launched_game_pid: Option<u32> = None;

    loop {
        let current_game_pid = division2_pid(&mut sys);
        // Politely self-exit while a LootWatch installer is running so the exe is never locked
        // (zero taskkill needed inside NSIS, 100% Windows Defender friendly).
        if is_installer_running(&sys) {
            return;
        }
        match current_game_pid {
            Some(pid) if last_launched_game_pid != Some(pid) => {
                // Only record `pid` AFTER the overlay is actually spawned — so if the previous
                // overlay is still displaying its 9.5s After Action Report and closing, we wait
                // cleanly and launch right after it finishes exiting!
                if !is_overlay_running(&sys) {
                    if let Some(overlay) = overlay_exe_path() {
                        if Command::new(overlay)
                            .arg("--wait-for-game")
                            .spawn()
                            .is_ok()
                        {
                            last_launched_game_pid = Some(pid);
                        }
                    }
                }
            }
            None => {
                last_launched_game_pid = None;
            }
            _ => {}
        }
        thread::sleep(Duration::from_secs(3));
    }
}
