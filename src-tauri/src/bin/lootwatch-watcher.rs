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

fn is_division2_running(sys: &mut System) -> bool {
    sys.refresh_processes_specifics(
        ProcessesToUpdate::All,
        true,
        ProcessRefreshKind::nothing(),
    );
    sys.processes().values().any(|p| {
        let name = p.name().to_string_lossy().to_lowercase();
        name == "thedivision2.exe"
            || name == "thedivision2_dx12.exe"
            || name == "thedivision2"
            || name == "thedivision2_dx12"
    })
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
    let mut game_was_running = false;

    loop {
        let running = is_division2_running(&mut sys);
        // Politely self-exit while a LootWatch installer is running so the exe is never locked
        // (zero taskkill needed inside NSIS, 100% Windows Defender friendly).
        if is_installer_running(&sys) {
            return;
        }
        if running && !game_was_running {
            if !is_overlay_running(&sys) {
                if let Some(overlay) = overlay_exe_path() {
                    let _ = Command::new(overlay)
                        .arg("--wait-for-game")
                        .spawn();
                }
            }
        }
        game_was_running = running;
        thread::sleep(Duration::from_secs(3));
    }
}
