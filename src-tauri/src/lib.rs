use reqwest::header::{HeaderMap, HeaderName, HeaderValue, ACCEPT, AUTHORIZATION, REFERER, USER_AGENT};
use serde::{Deserialize, Serialize};
use std::fs;
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicI32, AtomicI64, AtomicU64, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::{
    window::Color, Emitter, LogicalPosition, LogicalSize, Manager, Position, Size, State,
    WebviewUrl, WebviewWindow, WebviewWindowBuilder, WindowEvent,
};

#[cfg(desktop)]
use discord_rich_presence::{activity, DiscordIpc, DiscordIpcClient};
#[cfg(desktop)]
use sysinfo::{ProcessRefreshKind, ProcessesToUpdate, System};
#[cfg(desktop)]
use tauri::{
    image::Image,
    menu::{MenuBuilder, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
};
#[cfg(desktop)]
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
#[cfg(any(target_os = "linux", target_os = "windows"))]
use tauri_plugin_deep_link::DeepLinkExt;

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct SavedWindowBounds {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiscordRpcStatus {
    pub state: String,
    pub message: String,
    pub client_id: String,
    pub game_running: bool,
    pub activity: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AutoActivityPayload {
    pub activity: String,
    pub map: String,
    pub label: String,
}

#[cfg(desktop)]
const AUTO_PRESENCE_DISCORD_STATE: &str = "";
#[cfg(desktop)]
const DISCORD_LARGE_IMAGE_KEY: &str = "lootwatch_logo";
#[cfg(desktop)]
const DISCORD_LARGE_IMAGE_TEXT: &str = "Tom Clancy's The Division 2 — LootWatch";
#[cfg(desktop)]
const AUTO_PRESENCE_SCAN_INTERVAL: Duration = Duration::from_secs(8);
#[cfg(desktop)]
const AUTO_PRESENCE_TAIL_BYTES: u64 = 8192;
#[cfg(desktop)]
const AUTO_PRESENCE_AFK_SECS: u64 = 180;

const DISCORD_RPC_CLIENT_ID: &str = "1579443610179477639";

#[cfg(desktop)]
fn current_unix_secs() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

/// Shared runtime state keeping global hotkeys, click-through lock, tray labels,
/// persistent window bounds, focus debounce generation, Discord Rich Presence IPC,
/// and the TheDivision2 process/window watcher synchronized with the frontend.
pub struct OverlayState {
    pub click_through: AtomicBool,
    pub overlay_visible: AtomicBool,
    pub wait_for_game_mode: AtomicBool,
    pub is_pinned: AtomicBool,
    pub restoring_bounds: AtomicBool,
    pub auto_open_on_game_start: AtomicBool,
    pub auto_hide_on_game_focus: AtomicBool,
    pub minimize_to_tray_on_close: AtomicBool,
    pub division2_running: AtomicBool,
    pub division2_pids: Mutex<Vec<u32>>,
    pub game_exit_action: Mutex<String>,
    pub toggle_hotkey_label: Mutex<String>,
    pub base_overlay_width: Mutex<Option<f64>>,
    pub active_extension_width: Mutex<f64>,
    pub saved_window_bounds: Mutex<Option<SavedWindowBounds>>,
    pub bounds_save_generation: AtomicU64,
    pub reshade_banner_generation: AtomicU64,
    pub focus_blur_generation: AtomicU64,
    pub visibility_anim_gen: AtomicU64,
    pub is_animating_visibility: AtomicBool,
    pub current_reveal_width: AtomicI32,
    pub target_opacity: Mutex<f64>,
    pub overlay_anchor: Mutex<String>,
    pub discord_rpc_enabled: AtomicBool,
    pub discord_client_id: Mutex<String>,
    pub discord_activity_state: Mutex<String>,
    pub discord_activity_detail: Mutex<String>,
    pub active_game_map_override: Mutex<Option<String>>,
    pub last_log_detected_map: Mutex<Option<String>>,
    pub last_presence_emitted_label: Mutex<Option<String>>,
    pub discord_session_start: AtomicI64,
    pub discord_rpc_sync_in_flight: AtomicBool,
    pub discord_rpc_last_attempt: Mutex<Option<Instant>>,
    pub discord_rpc_connected_client_id: Mutex<Option<String>>,
    pub discord_rpc_status: Mutex<DiscordRpcStatus>,
    #[cfg(desktop)]
    pub discord_rpc_client: Mutex<Option<DiscordIpcClient>>,
    #[cfg(desktop)]
    pub toggle_shortcut: Mutex<Shortcut>,
    #[cfg(desktop)]
    pub tray_toggle_item: Mutex<Option<MenuItem<tauri::Wry>>>,
}

impl Default for OverlayState {
    fn default() -> Self {
        Self {
            click_through: AtomicBool::new(false),
            overlay_visible: AtomicBool::new(true),
            wait_for_game_mode: AtomicBool::new(false),
            is_pinned: AtomicBool::new(false),
            restoring_bounds: AtomicBool::new(false),
            auto_open_on_game_start: AtomicBool::new(true),
            auto_hide_on_game_focus: AtomicBool::new(true),
            minimize_to_tray_on_close: AtomicBool::new(true),
            division2_running: AtomicBool::new(false),
            division2_pids: Mutex::new(Vec::new()),
            game_exit_action: Mutex::new("close".to_string()),
            toggle_hotkey_label: Mutex::new("F9".to_string()),
            base_overlay_width: Mutex::new(None),
            active_extension_width: Mutex::new(0.0),
            saved_window_bounds: Mutex::new(None),
            bounds_save_generation: AtomicU64::new(0),
            reshade_banner_generation: AtomicU64::new(0),
            focus_blur_generation: AtomicU64::new(0),
            visibility_anim_gen: AtomicU64::new(0),
            is_animating_visibility: AtomicBool::new(false),
            current_reveal_width: AtomicI32::new(0),
            target_opacity: Mutex::new(1.0),
            overlay_anchor: Mutex::new("top-left".to_string()),
            discord_rpc_enabled: AtomicBool::new(true),
            discord_client_id: Mutex::new(DISCORD_RPC_CLIENT_ID.to_string()),
            discord_activity_state: Mutex::new("Playing The Division 2".to_string()),
            discord_activity_detail: Mutex::new(String::new()),
            active_game_map_override: Mutex::new(None),
            last_log_detected_map: Mutex::new(None),
            last_presence_emitted_label: Mutex::new(None),
            discord_session_start: AtomicI64::new(0),
            discord_rpc_sync_in_flight: AtomicBool::new(false),
            discord_rpc_last_attempt: Mutex::new(None),
            discord_rpc_connected_client_id: Mutex::new(None),
            discord_rpc_status: Mutex::new(DiscordRpcStatus {
                state: "waiting".to_string(),
                message: "Waiting for Discord".to_string(),
                client_id: DISCORD_RPC_CLIENT_ID.to_string(),
                game_running: false,
                activity: "Playing The Division 2".to_string(),
            }),
            #[cfg(desktop)]
            discord_rpc_client: Mutex::new(None),
            #[cfg(desktop)]
            toggle_shortcut: Mutex::new(Shortcut::new(None, Code::F9)),
            #[cfg(desktop)]
            tray_toggle_item: Mutex::new(None),
        }
    }
}

const DEFAULT_DRAWER_WIDTH: f64 = 540.0;
const MIN_PERSIST_WIDTH: f64 = 320.0;
const MIN_PERSIST_HEIGHT: f64 = 400.0;
const MAX_BASE_WIDTH: f64 = 1200.0;
const MAX_WINDOW_WIDTH: f64 = 1600.0;
const MAX_WINDOW_HEIGHT: f64 = 4000.0;

fn primary_work_area_logical(app: &tauri::AppHandle) -> (f64, f64, f64, f64) {
    if let Ok(Some(primary)) = app.primary_monitor() {
        let scale = primary.scale_factor().max(0.5);
        let work = primary.work_area();
        let wx = (work.position.x as f64) / scale;
        let wy = (work.position.y as f64) / scale;
        let ww = (work.size.width as f64) / scale;
        let wh = (work.size.height as f64) / scale;
        if ww >= 640.0 && wh >= 480.0 {
            return (wx.round(), wy.round(), ww.round(), wh.round());
        }
        let mx = (primary.position().x as f64) / scale;
        let my = (primary.position().y as f64) / scale;
        let mw = (primary.size().width as f64) / scale;
        let mh = (primary.size().height as f64) / scale;
        if mw >= 640.0 && mh >= 480.0 {
            return (mx.round(), my.round(), mw.round(), mh.round());
        }
    }
    (0.0, 0.0, 1920.0, 1040.0)
}

fn default_left_dock_bounds(app: &tauri::AppHandle) -> SavedWindowBounds {
    let (wx, wy, _ww, wh) = primary_work_area_logical(app);
    SavedWindowBounds {
        x: wx.round(),
        y: wy.round(),
        width: DEFAULT_DRAWER_WIDTH,
        height: wh.clamp(560.0, MAX_WINDOW_HEIGHT).round(),
    }
}

fn window_bounds_file_path(app: &tauri::AppHandle) -> Option<PathBuf> {
    #[cfg(target_os = "windows")]
    {
        if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
            let trimmed = local_app_data.trim();
            if !trimmed.is_empty() {
                return Some(
                    PathBuf::from(trimmed)
                        .join("LootWatch")
                        .join("window_bounds.json"),
                );
            }
        }
    }
    app.path()
        .app_config_dir()
        .ok()
        .map(|dir| dir.join("window_bounds.json"))
}

fn load_persisted_window_bounds(app: &tauri::AppHandle) -> Option<SavedWindowBounds> {
    let path = window_bounds_file_path(app)?;
    let raw = fs::read_to_string(path).ok()?;
    let parsed: SavedWindowBounds = serde_json::from_str(&raw).ok()?;
    if !parsed.x.is_finite()
        || !parsed.y.is_finite()
        || !parsed.width.is_finite()
        || !parsed.height.is_finite()
        || parsed.x < -10000.0
        || parsed.y < -10000.0
        || parsed.width < MIN_PERSIST_WIDTH
        || parsed.height < MIN_PERSIST_HEIGHT
    {
        return None;
    }
    Some(SavedWindowBounds {
        x: parsed.x.round(),
        y: parsed.y.round(),
        width: parsed.width.clamp(360.0, MAX_BASE_WIDTH).round(),
        height: parsed.height.clamp(560.0, MAX_WINDOW_HEIGHT).round(),
    })
}

fn persist_window_bounds(app: &tauri::AppHandle, bounds: SavedWindowBounds) {
    let Some(path) = window_bounds_file_path(app) else {
        return;
    };
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    if let Ok(json) = serde_json::to_string_pretty(&bounds) {
        let _ = fs::write(path, json);
    }
}

fn validate_bounds_on_monitors(
    app: &tauri::AppHandle,
    bounds: SavedWindowBounds,
) -> SavedWindowBounds {
    let clamped_w = bounds.width.clamp(360.0, MAX_BASE_WIDTH).round();
    let clamped_h = bounds.height.clamp(560.0, MAX_WINDOW_HEIGHT).round();

    let monitors = app.available_monitors().unwrap_or_default();
    if monitors.is_empty() {
        return SavedWindowBounds {
            x: bounds.x.round(),
            y: bounds.y.round(),
            width: clamped_w,
            height: clamped_h,
        };
    }

    // Check if the saved top-left / header area intersects any active monitor
    let probe_x = bounds.x + 60.0;
    let probe_y = bounds.y + 30.0;
    let on_any_monitor = monitors.iter().any(|m| {
        let s = m.scale_factor().max(0.5);
        let mx = (m.position().x as f64) / s;
        let my = (m.position().y as f64) / s;
        let mw = (m.size().width as f64) / s;
        let mh = (m.size().height as f64) / s;
        probe_x >= mx && probe_x <= mx + mw && probe_y >= my && probe_y <= my + mh
    });

    if on_any_monitor {
        return SavedWindowBounds {
            x: bounds.x.round(),
            y: bounds.y.round(),
            width: clamped_w,
            height: clamped_h,
        };
    }

    // Monitor setup changed (e.g., unplugged secondary display): snap onto primary left dock safely
    let (wx, wy, _ww, wh) = primary_work_area_logical(app);
    SavedWindowBounds {
        x: wx,
        y: wy,
        width: clamped_w,
        height: clamped_h.min(wh.max(560.0)).round(),
    }
}

fn capture_and_save_main_bounds(app: &tauri::AppHandle, window: &WebviewWindow) {
    let state = app.state::<OverlayState>();
    if state.restoring_bounds.load(Ordering::SeqCst)
        || state.is_animating_visibility.load(Ordering::SeqCst)
    {
        return;
    }
    if window.is_minimized().unwrap_or(false) || !window.is_visible().unwrap_or(true) {
        return;
    }

    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let Ok(pos) = window.outer_position() else {
        return;
    };
    let Ok(size) = window.inner_size() else {
        return;
    };

    let logical_x = (pos.x as f64) / scale;
    let logical_y = (pos.y as f64) / scale;
    if logical_x < -10000.0 || logical_y < -10000.0 {
        return;
    }

    let raw_logical_w = (size.width as f64) / scale;
    let raw_logical_h = (size.height as f64) / scale;
    // Ignore tiny/hidden/minimized resize events so saved bounds never get corrupted
    if raw_logical_w < MIN_PERSIST_WIDTH || raw_logical_h < MIN_PERSIST_HEIGHT {
        return;
    }

    let active_ext = state
        .active_extension_width
        .lock()
        .map(|g| *g)
        .unwrap_or(0.0);
    // Never overwrite the user's saved base width/position while a right-hand detail panel is open.
    if active_ext > 0.5 {
        return;
    }

    let logical_w = raw_logical_w.clamp(360.0, MAX_BASE_WIDTH);
    let logical_h = raw_logical_h.clamp(560.0, MAX_WINDOW_HEIGHT);

    let (wx, _wy, _ww, _wh) = primary_work_area_logical(app);
    let next_bounds = SavedWindowBounds {
        x: wx.round(),
        y: logical_y.round(),
        width: logical_w.round(),
        height: logical_h.round(),
    };

    if let Ok(mut base_guard) = state.base_overlay_width.lock() {
        *base_guard = Some(next_bounds.width);
    }

    let should_write = if let Ok(mut guard) = state.saved_window_bounds.lock() {
        let changed = match *guard {
            Some(prev) => {
                (prev.x - next_bounds.x).abs() >= 1.0
                    || (prev.y - next_bounds.y).abs() >= 1.0
                    || (prev.width - next_bounds.width).abs() >= 1.0
                    || (prev.height - next_bounds.height).abs() >= 1.0
            }
            None => true,
        };
        if changed {
            *guard = Some(next_bounds);
        }
        changed
    } else {
        false
    };

    if should_write {
        persist_window_bounds(app, next_bounds);
        let _ = window.emit("window-bounds-saved", next_bounds);
    }
}

fn schedule_debounced_save_main_bounds(app: &tauri::AppHandle) {
    let state = app.state::<OverlayState>();
    if state.restoring_bounds.load(Ordering::SeqCst) {
        return;
    }
    let gen = state.bounds_save_generation.fetch_add(1, Ordering::SeqCst) + 1;
    let app_handle = app.clone();
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(Duration::from_millis(250)).await;
        if app_handle
            .state::<OverlayState>()
            .bounds_save_generation
            .load(Ordering::SeqCst)
            != gen
        {
            return;
        }
        let save_handle = app_handle.clone();
        let _ = app_handle.run_on_main_thread(move || {
            if let Some(main_win) = save_handle.get_webview_window("main") {
                capture_and_save_main_bounds(&save_handle, &main_win);
            }
        });
    });
}

fn apply_saved_bounds_to_main(app: &tauri::AppHandle, window: &WebviewWindow) {
    let state = app.state::<OverlayState>();
    let saved = state.saved_window_bounds.lock().ok().and_then(|g| *g);
    let raw_bounds = match saved {
        Some(existing) => existing,
        None => {
            let defaults = default_left_dock_bounds(app);
            if let Ok(mut guard) = state.saved_window_bounds.lock() {
                *guard = Some(defaults);
            }
            if let Ok(mut base_guard) = state.base_overlay_width.lock() {
                *base_guard = Some(defaults.width);
            }
            persist_window_bounds(app, defaults);
            defaults
        }
    };

    let bounds = validate_bounds_on_monitors(app, raw_bounds);
    let active_ext = state
        .active_extension_width
        .lock()
        .map(|g| *g)
        .unwrap_or(0.0);
    let target_w = (bounds.width + active_ext).clamp(360.0, MAX_WINDOW_WIDTH);
    let anchor = state
        .overlay_anchor
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| "top-left".to_string());

    state.restoring_bounds.store(true, Ordering::SeqCst);
    let _ = window.set_size(Size::Logical(LogicalSize::new(target_w, bounds.height)));
    if let Some((tx, ty)) = compute_anchor_pos_physical(app, window, &anchor) {
        let _ = window.set_position(Position::Physical(tauri::PhysicalPosition::new(tx, ty)));
    } else {
        let (wx, wy, _ww, _wh) = primary_work_area_logical(app);
        let _ = window.set_position(Position::Logical(LogicalPosition::new(wx.round(), wy.round())));
    }
    apply_right_curved_region(window, 16);
    state.restoring_bounds.store(false, Ordering::SeqCst);
}

#[tauri::command]
fn get_saved_window_bounds(state: State<'_, OverlayState>) -> Option<SavedWindowBounds> {
    state.saved_window_bounds.lock().ok().and_then(|g| *g)
}

#[tauri::command]
fn save_window_bounds(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
    bounds: SavedWindowBounds,
) -> Result<SavedWindowBounds, String> {
    if !bounds.x.is_finite()
        || !bounds.y.is_finite()
        || !bounds.width.is_finite()
        || !bounds.height.is_finite()
        || bounds.width < MIN_PERSIST_WIDTH
        || bounds.height < MIN_PERSIST_HEIGHT
    {
        return Err("Ignored invalid window bounds.".to_string());
    }
    let normalized = SavedWindowBounds {
        x: bounds.x.round(),
        y: bounds.y.round(),
        width: bounds.width.clamp(360.0, MAX_BASE_WIDTH).round(),
        height: bounds.height.clamp(560.0, MAX_WINDOW_HEIGHT).round(),
    };
    if let Ok(mut base_guard) = state.base_overlay_width.lock() {
        *base_guard = Some(normalized.width);
    }
    if let Ok(mut guard) = state.saved_window_bounds.lock() {
        *guard = Some(normalized);
    }
    persist_window_bounds(&app, normalized);
    Ok(normalized)
}

#[tauri::command]
fn get_primary_work_area(app: tauri::AppHandle) -> SavedWindowBounds {
    let (wx, wy, ww, wh) = primary_work_area_logical(&app);
    SavedWindowBounds {
        x: wx,
        y: wy,
        width: ww,
        height: wh,
    }
}

#[tauri::command]
fn snap_overlay_to_standard_drawer(
    app: tauri::AppHandle,
    window: WebviewWindow,
    state: State<'_, OverlayState>,
) -> Result<SavedWindowBounds, String> {
    let defaults = default_left_dock_bounds(&app);
    let active_ext = state
        .active_extension_width
        .lock()
        .map(|g| *g)
        .unwrap_or(0.0);

    if let Ok(mut base_guard) = state.base_overlay_width.lock() {
        *base_guard = Some(defaults.width);
    }
    if let Ok(mut guard) = state.saved_window_bounds.lock() {
        *guard = Some(defaults);
    }
    persist_window_bounds(&app, defaults);

    let target_w = (defaults.width + active_ext).clamp(360.0, MAX_WINDOW_WIDTH);
    state.restoring_bounds.store(true, Ordering::SeqCst);
    let resize_res = window
        .set_size(Size::Logical(LogicalSize::new(target_w, defaults.height)))
        .map_err(|e| format!("Failed to snap drawer size: {e}"));
    let _ = window.set_position(Position::Logical(LogicalPosition::new(
        defaults.x, defaults.y,
    )));
    state.restoring_bounds.store(false, Ordering::SeqCst);
    resize_res?;

    let _ = window.emit("window-bounds-saved", defaults);
    Ok(defaults)
}

/// Toggles Overlay Pin state: when pinned, prevents auto-hide on game focus
/// so the user can keep the HUD pinned cleanly during gameplay.
#[tauri::command]
fn set_overlay_pinned(state: State<'_, OverlayState>, pinned: bool) -> Result<bool, String> {
    state.is_pinned.store(pinned, Ordering::SeqCst);
    Ok(pinned)
}

/// Generates a crisp 32x32 SHD Orange emblem RGBA icon for the Windows System Tray
/// so tray initialization succeeds even if no external .ico file is bundled.
#[cfg(desktop)]
fn build_shd_tray_icon() -> Image<'static> {
    const SIZE: u32 = 32;
    let mut rgba = vec![0u8; (SIZE * SIZE * 4) as usize];
    let center = (SIZE as f32) / 2.0 - 0.5;

    for y in 0..SIZE {
        for x in 0..SIZE {
            let dx = (x as f32) - center;
            let dy = (y as f32) - center;
            let dist = (dx * dx + dy * dy).sqrt();
            let idx = ((y * SIZE + x) * 4) as usize;

            // Dark circular badge backing
            if dist <= 15.0 {
                rgba[idx] = 15;
                rgba[idx + 1] = 17;
                rgba[idx + 2] = 23;
                rgba[idx + 3] = 255;
            }

            // Outer SHD Orange tactical segmented ring
            if (10.2..=13.4).contains(&dist) {
                let angle = dy.atan2(dx).to_degrees();
                // Leave a clean subtle notch at top-right like the HUD emblem
                if !(25.0..=62.0).contains(&angle) {
                    rgba[idx] = 255;
                    rgba[idx + 1] = 107;
                    rgba[idx + 2] = 0;
                    rgba[idx + 3] = 255;
                }
            }

            // Center SHD Orange core dot
            if dist <= 4.3 {
                rgba[idx] = 255;
                rgba[idx + 1] = 107;
                rgba[idx + 2] = 0;
                rgba[idx + 3] = 255;
            }
        }
    }

    Image::new_owned(rgba, SIZE, SIZE)
}

/// Returns the active Windows install folder path for the First-Run Setup Wizard summary.
#[tauri::command]
fn get_install_path() -> String {
    std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(|dir| dir.display().to_string()))
        .unwrap_or_else(|| "C:\\Program Files\\LootWatch".to_string())
}

/// Returns true if a lowercased process name belongs to the actual Division 2 game executable
/// (`TheDivision2.exe` or `TheDivision2_DX12.exe`), ignoring Steam, Ubisoft Connect (`upc.exe`),
/// Easy Anti-Cheat (`EACLaunch.exe`), crash reporters, and LootWatch itself.
#[cfg(desktop)]
fn is_division2_process_name(name_lower: &str) -> bool {
    let trimmed = name_lower.trim();
    if trimmed.contains("steam")
        || trimmed.contains("upc")
        || trimmed.contains("ubisoft")
        || trimmed.contains("uplay")
        || trimmed.contains("eac")
        || trimmed.contains("easyanticheat")
        || trimmed.contains("lootwatch")
    {
        return false;
    }
    trimmed.ends_with("thedivision2.exe")
        || trimmed.ends_with("thedivision2_dx12.exe")
        || trimmed == "thedivision2"
        || trimmed == "thedivision2_dx12"
}

/// Returns true if a lowercased window title belongs strictly to the visible Division 2 game window
/// (`Tom Clancy's The Division 2` / `Tom Clancy's The Division® 2`), ignoring launchers/browsers.
#[cfg(target_os = "windows")]
fn is_division2_window_title(title_lower: &str) -> bool {
    let trimmed = title_lower.trim();
    trimmed == "tom clancy's the division 2" || trimmed == "tom clancy's the division® 2"
}

/// Uses Win32 `FindWindowW` + `EnumWindows` to detect a visible game window titled
/// "Tom Clancy's The Division 2" (reliably detecting Steam -> Ubisoft Connect -> EAC launches),
/// returning its owning PID if present.
#[cfg(desktop)]
fn find_division2_visible_window_pid() -> Option<u32> {
    #[cfg(target_os = "windows")]
    {
        use windows::core::PCWSTR;
        use windows::Win32::Foundation::{BOOL, HWND, LPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{
            EnumWindows, FindWindowW, GetWindowTextW, GetWindowThreadProcessId, IsWindowVisible,
        };

        // 1. Fast direct check via FindWindowW for canonical exact titles
        for candidate in [
            "Tom Clancy's The Division 2",
            "Tom Clancy's The Division® 2",
        ] {
            let wide: Vec<u16> = candidate.encode_utf16().chain(std::iter::once(0)).collect();
            unsafe {
                if let Ok(hwnd) = FindWindowW(PCWSTR::null(), PCWSTR(wide.as_ptr())) {
                    if !hwnd.0.is_null() && IsWindowVisible(hwnd).as_bool() {
                        let mut pid: u32 = 0;
                        GetWindowThreadProcessId(hwnd, Some(&mut pid));
                        if pid != std::process::id() {
                            return Some(pid);
                        }
                    }
                }
            }
        }

        // 2. Fallback scan via EnumWindows for any visible window titled "Tom Clancy's The Division 2"
        struct TitleSearchCtx {
            found_pid: Option<u32>,
        }

        unsafe extern "system" fn enum_title_proc(hwnd: HWND, lparam: LPARAM) -> BOOL {
            let ctx = &mut *(lparam.0 as *mut TitleSearchCtx);
            if !IsWindowVisible(hwnd).as_bool() {
                return BOOL(1);
            }

            let mut title_buf = [0u16; 256];
            let title_len = GetWindowTextW(hwnd, &mut title_buf);
            if title_len <= 0 {
                return BOOL(1);
            }

            let title_lower =
                String::from_utf16_lossy(&title_buf[..title_len as usize]).to_lowercase();
            if is_division2_window_title(&title_lower) {
                let mut pid: u32 = 0;
                GetWindowThreadProcessId(hwnd, Some(&mut pid));
                if pid != std::process::id() {
                    ctx.found_pid = Some(pid);
                    return BOOL(0);
                }
            }

            BOOL(1)
        }

        let mut ctx = TitleSearchCtx { found_pid: None };
        unsafe {
            let _ = EnumWindows(
                Some(enum_title_proc),
                LPARAM(&mut ctx as *mut TitleSearchCtx as isize),
            );
        }
        ctx.found_pid
    }

    #[cfg(not(target_os = "windows"))]
    {
        None
    }
}

/// Smoothly returns keyboard and mouse focus straight back to The Division 2 on Windows
/// using EnumWindows (matching cached TheDivision2 PIDs or "Tom Clancy's The Division 2" title)
/// + SetForegroundWindow.
fn refocus_division2_window(app: &tauri::AppHandle) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::{BOOL, HWND, LPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{
            BringWindowToTop, EnumWindows, GetWindowTextW, GetWindowThreadProcessId,
            IsWindowVisible, SetForegroundWindow,
        };

        struct SearchCtx {
            pids: Vec<u32>,
            found: Option<HWND>,
        }

        unsafe extern "system" fn enum_proc(hwnd: HWND, lparam: LPARAM) -> BOOL {
            let ctx = &mut *(lparam.0 as *mut SearchCtx);
            if !IsWindowVisible(hwnd).as_bool() {
                return BOOL(1);
            }

            let mut title_buf = [0u16; 256];
            let title_len = GetWindowTextW(hwnd, &mut title_buf);
            let title_lower = if title_len > 0 {
                String::from_utf16_lossy(&title_buf[..title_len as usize]).to_lowercase()
            } else {
                String::new()
            };

            // Never refocus LootWatch itself
            if title_lower.contains("lootwatch") {
                return BOOL(1);
            }

            let mut win_pid: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut win_pid));
            if win_pid == std::process::id() {
                return BOOL(1);
            }

            let matched_pid = win_pid != 0 && ctx.pids.contains(&win_pid);
            let matched_title = is_division2_window_title(&title_lower);

            if matched_pid || matched_title {
                ctx.found = Some(hwnd);
                return BOOL(0);
            }

            BOOL(1)
        }

        let pids = app
            .state::<OverlayState>()
            .division2_pids
            .lock()
            .map(|g| g.clone())
            .unwrap_or_default();

        let mut ctx = SearchCtx { pids, found: None };
        unsafe {
            let _ = EnumWindows(Some(enum_proc), LPARAM(&mut ctx as *mut SearchCtx as isize));
            if let Some(game_hwnd) = ctx.found {
                let _ = BringWindowToTop(game_hwnd);
                let _ = SetForegroundWindow(game_hwnd);
            }
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = app;
    }
}

/// Returns true if ANY LootWatch window (`main`, `arcade-invite-toast`, `reshade-banner`,
/// or any window owned by this process) currently holds OS focus so auto-hide NEVER triggers
/// when interacting with LootWatch.
fn is_any_lootwatch_window_focused(app: &tauri::AppHandle) -> bool {
    for win in app.webview_windows().values() {
        if win.is_focused().unwrap_or(false) {
            return true;
        }
    }

    #[cfg(target_os = "windows")]
    {
        use windows::Win32::UI::WindowsAndMessaging::{
            GetForegroundWindow, GetWindowThreadProcessId,
        };
        unsafe {
            let fg_hwnd = GetForegroundWindow();
            if !fg_hwnd.0.is_null() {
                let mut fg_pid: u32 = 0;
                GetWindowThreadProcessId(fg_hwnd, Some(&mut fg_pid));
                if fg_pid != 0 && fg_pid == std::process::id() {
                    return true;
                }
            }
        }
    }

    false
}

/// Checks whether the current OS foreground window belongs to The Division 2
/// (matching cached `TheDivision2` PIDs or a visible window titled "Tom Clancy's The Division 2").
fn is_foreground_window_division2(app: &tauri::AppHandle) -> bool {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::UI::WindowsAndMessaging::{
            GetForegroundWindow, GetWindowTextW, GetWindowThreadProcessId,
        };

        let pids = app
            .state::<OverlayState>()
            .division2_pids
            .lock()
            .map(|g| g.clone())
            .unwrap_or_default();

        unsafe {
            let hwnd = GetForegroundWindow();
            if hwnd.0.is_null() {
                return false;
            }

            let mut fg_pid: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut fg_pid));
            if fg_pid == std::process::id() {
                return false;
            }

            let mut title_buf = [0u16; 256];
            let title_len = GetWindowTextW(hwnd, &mut title_buf);
            let title_lower = if title_len > 0 {
                String::from_utf16_lossy(&title_buf[..title_len as usize]).to_lowercase()
            } else {
                String::new()
            };

            if title_lower.contains("lootwatch") {
                return false;
            }

            let matched_pid = fg_pid != 0 && pids.contains(&fg_pid);
            let matched_title = is_division2_window_title(&title_lower);
            matched_pid || matched_title
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = app;
        false
    }
}

/// Hides the main overlay immediately (0ms delay) on the main thread when OS focus moves away
/// from LootWatch (to The Division 2 or any external window), preventing any hide lag.
fn hide_main_window_on_focus_loss(app: &tauri::AppHandle, window: &WebviewWindow) {
    capture_and_save_main_bounds(app, window);
    let state = app.state::<OverlayState>();
    state.overlay_visible.store(false, Ordering::SeqCst);
    let _ = window.hide();
    let _ = app.emit("overlay-visibility-changed", false);
}

/// Hides the main overlay after letting the GPU-accelerated CSS left-edge retract complete.
/// Never shrinks `SetWindowRgn` to 1px wide, eliminating stuck taskbar slivers and grey frames.
fn hide_main_window_with_fade(app: &tauri::AppHandle, window: &WebviewWindow) {
    capture_and_save_main_bounds(app, window);
    let state = app.state::<OverlayState>();
    state.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
    let gen = state.visibility_anim_gen.fetch_add(1, Ordering::SeqCst) + 1;
    let target_opacity = state
        .target_opacity
        .lock()
        .map(|g| *g)
        .unwrap_or(1.0)
        .clamp(0.4, 1.0);
    state.overlay_visible.store(false, Ordering::SeqCst);
    state.is_animating_visibility.store(true, Ordering::SeqCst);
    let _ = app.emit("overlay-visibility-changed", false);

    let app_handle = app.clone();
    tauri::async_runtime::spawn(async move {
        // Wait for the 110ms CSS opacity fade to complete smoothly before hiding
        tokio::time::sleep(Duration::from_millis(125)).await;
        let cur_gen = app_handle
            .state::<OverlayState>()
            .visibility_anim_gen
            .load(Ordering::SeqCst);
        if cur_gen == gen && !app_handle.state::<OverlayState>().overlay_visible.load(Ordering::SeqCst) {
            let hide_handle = app_handle.clone();
            let _ = app_handle.run_on_main_thread(move || {
                if let Some(main_win) = hide_handle.get_webview_window("main") {
                    let _ = main_win.hide();
                    let _ = apply_native_window_opacity(&main_win, target_opacity);
                }
                let st = hide_handle.state::<OverlayState>();
                st.current_reveal_width.store(0, Ordering::SeqCst);
                st.is_animating_visibility.store(false, Ordering::SeqCst);
                refocus_division2_window(&hide_handle);
            });
        }
    });
}

/// Shows the main overlay cleanly on the left edge of the primary monitor at full opacity
/// while the GPU-accelerated CSS drawer slides in smoothly from the left.
fn show_main_window_with_focus(app: &tauri::AppHandle, window: &WebviewWindow) {
    let state = app.state::<OverlayState>();
    state.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
    let _gen = state.visibility_anim_gen.fetch_add(1, Ordering::SeqCst) + 1;
    let target_opacity = state
        .target_opacity
        .lock()
        .map(|g| *g)
        .unwrap_or(1.0)
        .clamp(0.4, 1.0);
    state.overlay_visible.store(true, Ordering::SeqCst);
    state.is_animating_visibility.store(false, Ordering::SeqCst);

    apply_saved_bounds_to_main(app, window);
    let full_w = window.outer_size().map(|s| s.width as i32).unwrap_or(540).max(1);
    state.current_reveal_width.store(full_w, Ordering::SeqCst);

    apply_right_curved_region(window, 16);
    let _ = apply_native_window_opacity(window, target_opacity);
    let _ = window.unminimize();
    let _ = window.show();
    let _ = window.set_always_on_top(true);
    if !state.click_through.load(Ordering::SeqCst) {
        let _ = window.set_focus();
    }
    let _ = app.emit("overlay-visibility-changed", true);
}

/// Helper to toggle the main overlay window visibility cleanly (used by global F9 hotkey & tray).
fn toggle_main_window_visibility(app: &tauri::AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };

    let state = app.state::<OverlayState>();
    let visible = state.overlay_visible.load(Ordering::SeqCst)
        && window.is_visible().unwrap_or(true)
        && !window.is_minimized().unwrap_or(false);

    if visible {
        hide_main_window_with_fade(app, &window);
    } else {
        show_main_window_with_focus(app, &window);
    }
}

/// Helper to toggle OS-level click-through HUD lock (used by Alt+K & tray menu).
fn toggle_main_window_click_through(app: &tauri::AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let state = app.state::<OverlayState>();
    let next_locked = !state.click_through.load(Ordering::SeqCst);
    if window.set_ignore_cursor_events(next_locked).is_ok() {
        state.click_through.store(next_locked, Ordering::SeqCst);
        let _ = window.emit("hud-lock-changed", next_locked);
    }
}

/// Validates that external proxy requests only target approved Division 2 data hosts.
fn is_allowed_external_url(url: &str) -> bool {
    let lower = url.trim().to_ascii_lowercase();
    lower.starts_with("https://prototrack.gg")
        || lower.starts_with("https://www.prototrack.gg")
        || lower.starts_with("https://divgaming.com")
        || lower.starts_with("https://www.divgaming.com")
        || lower.starts_with("https://api.divgaming.com")
        || lower.starts_with("https://rubenalamina.mx")
        || lower.starts_with("https://www.rubenalamina.mx")
        || lower.starts_with("https://api.steampowered.com")
        || lower.starts_with("https://steamcommunity.com")
        || lower.starts_with("https://www.ubisoft.com")
        || lower.starts_with("https://ubisoft.com")
        || lower.starts_with("https://news.ubisoft.com")
}

/// Native Rust HTTP proxy bypassing WebView2 CORS for ProtoTrack.gg and DivGaming live feeds.
#[tauri::command]
async fn fetch_external_url(url: String, api_key: Option<String>) -> Result<String, String> {
    if !is_allowed_external_url(&url) {
        return Err(format!("Blocked unapproved external host: {url}"));
    }

    let mut headers = HeaderMap::new();
    headers.insert(
        USER_AGENT,
        HeaderValue::from_static(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        ),
    );
    headers.insert(
        ACCEPT,
        HeaderValue::from_static(
            "text/html,application/xhtml+xml,application/json,application/xml;q=0.9,*/*;q=0.8",
        ),
    );
    headers.insert(
        HeaderName::from_static("accept-language"),
        HeaderValue::from_static("en-US,en;q=0.9"),
    );
    headers.insert(
        HeaderName::from_static("cache-control"),
        HeaderValue::from_static("no-cache"),
    );
    headers.insert(
        HeaderName::from_static("pragma"),
        HeaderValue::from_static("no-cache"),
    );

    let lower_url = url.to_ascii_lowercase();
    if lower_url.contains("prototrack.gg") {
        headers.insert(REFERER, HeaderValue::from_static("https://prototrack.gg/"));
    } else if lower_url.contains("divgaming.com") {
        headers.insert(REFERER, HeaderValue::from_static("https://divgaming.com/"));
    } else if lower_url.contains("rubenalamina.mx") {
        headers.insert(
            REFERER,
            HeaderValue::from_static("https://rubenalamina.mx/the-division-weekly-vendor-reset/"),
        );
    } else if lower_url.contains("steamcommunity.com") {
        headers.insert(
            REFERER,
            HeaderValue::from_static("https://steamcommunity.com/app/2221490/allnews/"),
        );
    } else if lower_url.contains("ubisoft.com") {
        headers.insert(
            REFERER,
            HeaderValue::from_static("https://www.ubisoft.com/"),
        );
    }

    if let Some(key) = api_key {
        let trimmed = key.trim();
        if !trimmed.is_empty() {
            if let Ok(val) = HeaderValue::from_str(trimmed) {
                headers.insert(HeaderName::from_static("x-api-key"), val);
            }
            if let Ok(bearer) = HeaderValue::from_str(&format!("Bearer {trimmed}")) {
                headers.insert(AUTHORIZATION, bearer);
            }
        }
    }

    let client = reqwest::Client::builder()
        .default_headers(headers)
        .timeout(Duration::from_secs(15))
        .build()
        .map_err(|e| format!("Failed to build HTTP client: {e}"))?;

    let response = client
        .get(&url)
        .send()
        .await
        .map_err(|e| format!("Network request failed for {url}: {e}"))?;

    let status = response.status();
    if !status.is_success() {
        return Err(format!("HTTP {} for {}", status.as_u16(), url));
    }

    // Return the complete HTML / JSON / text response body without truncation
    response
        .text()
        .await
        .map_err(|e| format!("Failed to read response body for {url}: {e}"))
}

/// Expands the outer Tauri window outward to the right by `extension_width` logical pixels while
/// keeping `x` anchored flush on the left edge (never overwriting the user's saved `baseOverlayWidth`).
/// When `extension_width == 0`, restores the exact saved base width without moving or shrinking.
#[tauri::command]
fn set_overlay_extension(
    window: WebviewWindow,
    state: State<'_, OverlayState>,
    extension_width: f64,
    base_width: Option<f64>,
) -> Result<f64, String> {
    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let current_size = window
        .inner_size()
        .map(|s| ((s.width as f64) / scale, (s.height as f64) / scale))
        .unwrap_or((DEFAULT_DRAWER_WIDTH, 1040.0));
    let saved_outer_pos = window.outer_position().ok();

    let monitor_logical_w = window
        .current_monitor()
        .ok()
        .flatten()
        .map(|m| (m.size().width as f64) / m.scale_factor().max(0.5))
        .unwrap_or(1920.0);
    let max_expanded_base = (monitor_logical_w * 0.30).max(440.0).min(MAX_BASE_WIDTH);
    let max_total_screen_w = (monitor_logical_w * 0.72)
        .round()
        .min(MAX_WINDOW_WIDTH)
        .max(960.0);

    let clamped_ext = extension_width.clamp(0.0, 1100.0);
    let prev_ext = state
        .active_extension_width
        .lock()
        .map(|g| *g)
        .unwrap_or(0.0);

    let saved_bounds = state.saved_window_bounds.lock().ok().and_then(|g| *g);

    let locked_base = {
        let mut base_guard = state
            .base_overlay_width
            .lock()
            .map_err(|_| "Overlay base width lock poisoned.".to_string())?;

        if clamped_ext > 0.5 {
            if prev_ext <= 0.5 || base_guard.is_none() {
                let inferred = (current_size.0 - prev_ext)
                    .max(saved_bounds.map(|b| b.width).unwrap_or(DEFAULT_DRAWER_WIDTH))
                    .clamp(360.0, MAX_BASE_WIDTH);
                *base_guard = Some(inferred.round());
            }
            base_guard
                .or_else(|| saved_bounds.map(|b| b.width))
                .unwrap_or(DEFAULT_DRAWER_WIDTH)
        } else {
            let restored = base_guard
                .or_else(|| saved_bounds.map(|b| b.width))
                .unwrap_or_else(|| (current_size.0 - prev_ext).clamp(360.0, MAX_BASE_WIDTH));
            *base_guard = Some(restored.round());
            restored
        }
    };

    if let Ok(mut ext_guard) = state.active_extension_width.lock() {
        *ext_guard = clamped_ext;
    }

    let effective_base = if clamped_ext > 0.5 {
        base_width
            .unwrap_or(locked_base)
            .clamp(360.0, max_expanded_base)
            .round()
    } else {
        locked_base
    };

    let target_width = if clamped_ext > 0.5 {
        (effective_base + clamped_ext).clamp(360.0, max_total_screen_w)
    } else {
        locked_base.clamp(360.0, MAX_WINDOW_WIDTH)
    };
    let anchor_x = saved_bounds
        .map(|b| b.x)
        .or_else(|| saved_outer_pos.map(|p| (p.x as f64) / scale))
        .unwrap_or(0.0);
    let anchor_y = saved_bounds
        .map(|b| b.y)
        .or_else(|| saved_outer_pos.map(|p| (p.y as f64) / scale))
        .unwrap_or(0.0);

    state.restoring_bounds.store(true, Ordering::SeqCst);
    let _ = window.set_size(Size::Logical(LogicalSize::new(target_width, current_size.1.max(360.0))));
    let anchor = state
        .overlay_anchor
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| "top-left".to_string());
    if anchor == "top-right" || anchor == "bottom-center" {
        if let Some((tx, ty)) = compute_anchor_pos_physical(window.app_handle(), &window, &anchor) {
            let _ = window.set_position(Position::Physical(tauri::PhysicalPosition::new(tx, ty)));
        }
    } else {
        // Keep x flush on the left edge (expand strictly outward to the right)
        let _ = window.set_position(Position::Logical(LogicalPosition::new(
            anchor_x.round(),
            anchor_y.round(),
        )));
    }
    apply_anchored_curved_region(&window, &anchor, 16);
    state.restoring_bounds.store(false, Ordering::SeqCst);
    Ok(locked_base)
}

/// Smoothly widens or restores the overlay window width while preserving top-left (x, y) anchor.
#[tauri::command]
fn set_overlay_width(window: WebviewWindow, width: f64) -> Result<(), String> {
    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let current_height = window
        .inner_size()
        .map(|s| (s.height as f64) / scale)
        .unwrap_or(1040.0);
    let saved_outer_pos = window.outer_position().ok();

    let clamped_width = width.clamp(360.0, MAX_WINDOW_WIDTH);
    window
        .set_size(Size::Logical(LogicalSize::new(clamped_width, current_height)))
        .map_err(|e| format!("Failed to resize overlay window: {e}"))?;

    if let Some(pos) = saved_outer_pos {
        let _ = window.set_position(Position::Physical(pos));
    }
    Ok(())
}

/// Resizes both width and height of the overlay window for Compact/Standard/Wide size presets
/// while preserving top-left (x, y) anchor and any active right-side extension panel.
#[tauri::command]
fn set_overlay_size(
    app: tauri::AppHandle,
    window: WebviewWindow,
    state: State<'_, OverlayState>,
    width: f64,
    height: f64,
) -> Result<(), String> {
    let saved_outer_pos = window.outer_position().ok();
    let active_ext = state
        .active_extension_width
        .lock()
        .map(|g| *g)
        .unwrap_or(0.0);

    let clamped_base = width.clamp(360.0, MAX_BASE_WIDTH).round();
    let clamped_height = height.clamp(560.0, MAX_WINDOW_HEIGHT).round();

    if let Ok(mut base_guard) = state.base_overlay_width.lock() {
        *base_guard = Some(clamped_base);
    }

    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let next_x = saved_outer_pos
        .map(|p| ((p.x as f64) / scale).round())
        .unwrap_or(0.0);
    let next_y = saved_outer_pos
        .map(|p| ((p.y as f64) / scale).round())
        .unwrap_or(0.0);

    let saved = SavedWindowBounds {
        x: next_x,
        y: next_y,
        width: clamped_base,
        height: clamped_height,
    };
    if let Ok(mut guard) = state.saved_window_bounds.lock() {
        *guard = Some(saved);
    }
    persist_window_bounds(&app, saved);

    let target_width = (clamped_base + active_ext).clamp(360.0, MAX_WINDOW_WIDTH);
    state.restoring_bounds.store(true, Ordering::SeqCst);
    let resize_res = window
        .set_size(Size::Logical(LogicalSize::new(target_width, clamped_height)))
        .map_err(|e| format!("Failed to resize overlay window: {e}"));

    if let Some(pos) = saved_outer_pos {
        let _ = window.set_position(Position::Physical(pos));
    }
    state.restoring_bounds.store(false, Ordering::SeqCst);
    resize_res?;

    let _ = window.emit("window-bounds-saved", saved);
    Ok(())
}

/// Enable or disable OS-level click-through so mouse clicks pass directly through to The Division 2.
#[tauri::command]
fn set_click_through(
    window: WebviewWindow,
    state: State<'_, OverlayState>,
    enabled: bool,
) -> Result<bool, String> {
    window
        .set_ignore_cursor_events(enabled)
        .map_err(|e| format!("Failed to update click-through mode: {e}"))?;

    state.click_through.store(enabled, Ordering::SeqCst);
    let _ = window.emit("hud-lock-changed", enabled);
    Ok(enabled)
}

#[tauri::command]
fn get_click_through(state: State<'_, OverlayState>) -> bool {
    state.click_through.load(Ordering::SeqCst)
}

/// Dynamically rebinds the global Overlay Show/Hide hotkey (default: F9), unregisters the previous
/// toggle hotkey without disturbing Alt+K, and updates the System Tray menu label live.
#[tauri::command]
fn rebind_overlay_hotkey(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
    new_shortcut: String,
) -> Result<String, String> {
    let trimmed = new_shortcut.trim();
    if trimmed.is_empty() {
        return Err("Hotkey cannot be empty.".to_string());
    }

    #[cfg(desktop)]
    {
        let parsed: Shortcut = trimmed
            .parse()
            .map_err(|e| format!("Invalid hotkey '{trimmed}': {e}"))?;

        let reserved_click_through = Shortcut::new(Some(Modifiers::ALT), Code::KeyK);
        if parsed == reserved_click_through {
            return Err("Alt+K is reserved for Click-Through HUD Lock.".to_string());
        }

        let previous_shortcut = {
            let guard = state
                .toggle_shortcut
                .lock()
                .map_err(|_| "Hotkey state lock poisoned.".to_string())?;
            *guard
        };

        if parsed != previous_shortcut {
            let _ = app.global_shortcut().unregister(previous_shortcut);
            if let Err(err) = app.global_shortcut().register(parsed) {
                // Restore previous hotkey if OS registration failed (e.g. conflict with another app)
                let _ = app.global_shortcut().register(previous_shortcut);
                return Err(format!("Could not register '{trimmed}': {err}"));
            }

            if let Ok(mut guard) = state.toggle_shortcut.lock() {
                *guard = parsed;
            }
        }

        if let Ok(mut label_guard) = state.toggle_hotkey_label.lock() {
            *label_guard = trimmed.to_string();
        }

        if let Ok(tray_guard) = state.tray_toggle_item.lock() {
            if let Some(ref menu_item) = *tray_guard {
                let _ = menu_item.set_text(format!("Show / Hide LootWatch ({trimmed})"));
            }
        }

        let _ = app.emit("overlay-hotkey-changed", trimmed.to_string());
        Ok(trimmed.to_string())
    }

    #[cfg(not(desktop))]
    {
        let _ = (app, state);
        Ok(trimmed.to_string())
    }
}

/// Syncs game-process watcher, auto-hide on game focus, and System Tray close behavior
/// from Settings into Rust runtime state.
#[tauri::command]
fn update_watcher_settings(
    state: State<'_, OverlayState>,
    auto_open_on_game_start: bool,
    auto_hide_on_game_focus: Option<bool>,
    game_exit_action: String,
    minimize_to_tray_on_close: bool,
) -> Result<(), String> {
    state
        .auto_open_on_game_start
        .store(auto_open_on_game_start, Ordering::SeqCst);
    if let Some(auto_hide) = auto_hide_on_game_focus {
        state
            .auto_hide_on_game_focus
            .store(auto_hide, Ordering::SeqCst);
    }
    state
        .minimize_to_tray_on_close
        .store(minimize_to_tray_on_close, Ordering::SeqCst);

    let normalized_action = if game_exit_action.eq_ignore_ascii_case("hide")
        || game_exit_action.eq_ignore_ascii_case("tray")
    {
        "tray".to_string()
    } else {
        "close".to_string()
    };

    if let Ok(mut guard) = state.game_exit_action.lock() {
        *guard = normalized_action;
    }

    Ok(())
}

/// Explicitly sets the user's "When The Division 2 Closes" preference ("close" vs "tray", defaulted to "close").
#[tauri::command]
fn set_game_exit_behavior(
    state: State<'_, OverlayState>,
    mode: String,
) -> Result<String, String> {
    let normalized = if mode.eq_ignore_ascii_case("tray")
        || mode.eq_ignore_ascii_case("hide")
    {
        "tray".to_string()
    } else {
        "close".to_string()
    };

    if let Ok(mut guard) = state.game_exit_action.lock() {
        *guard = normalized.clone();
    }

    Ok(normalized)
}

#[tauri::command]
fn get_division2_running(state: State<'_, OverlayState>) -> bool {
    state.division2_running.load(Ordering::SeqCst)
}

#[tauri::command]
fn get_overlay_visible(state: State<'_, OverlayState>) -> bool {
    state.overlay_visible.load(Ordering::SeqCst)
}

#[cfg(target_os = "windows")]
const WATCHER_LEGACY_FILES: &[&str] = &[
    "LootWatchWatcher.vbs",
    "lootwatch-game-trigger.ps1",
    "lootwatch-game-trigger.vbs",
    "lootwatch-game-trigger.xml",
    ".watcher_disabled",
];

#[cfg(target_os = "windows")]
fn trigger_candidate_dirs() -> Vec<PathBuf> {
    let mut dirs = Vec::new();
    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
        let trimmed = local_app_data.trim();
        if !trimmed.is_empty() {
            dirs.push(PathBuf::from(trimmed).join("LootWatch"));
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(parent) = exe.parent() {
            let p = parent.to_path_buf();
            if !dirs.contains(&p) {
                dirs.push(p);
            }
        }
    }
    dirs
}

/// Removes any leftover legacy VBS/PS1 watcher scripts using pure filesystem calls.
/// No wscript.exe, powershell.exe, schtasks.exe, or reg.exe subprocesses are spawned,
/// avoiding Windows Defender heuristic false positives during installs and updates.
#[cfg(target_os = "windows")]
fn cleanup_legacy_game_watchers() {
    for dir in trigger_candidate_dirs() {
        for file in WATCHER_LEGACY_FILES {
            let _ = fs::remove_file(dir.join(file));
        }
    }
}

#[cfg(target_os = "windows")]
#[allow(dead_code)]
fn is_game_launch_trigger_registered() -> bool {
    false
}

#[cfg(not(target_os = "windows"))]
fn is_game_launch_trigger_registered() -> bool {
    false
}

#[cfg(target_os = "windows")]
fn unregister_game_launch_trigger_internal(_keep_disabled_marker: bool) -> Result<(), String> {
    cleanup_legacy_game_watchers();
    Ok(())
}

#[cfg(target_os = "windows")]
#[allow(dead_code)]
fn unregister_game_launch_trigger() -> Result<(), String> {
    cleanup_legacy_game_watchers();
    Ok(())
}

#[cfg(not(target_os = "windows"))]
fn unregister_game_launch_trigger() -> Result<(), String> {
    Ok(())
}

/// Kept as a safe no-op that cleans up legacy VBS files.
/// Auto-start is managed cleanly by `tauri-plugin-autostart` and the pure-Rust process watcher.
#[cfg(target_os = "windows")]
fn register_game_launch_trigger() -> Result<(), String> {
    cleanup_legacy_game_watchers();
    Ok(())
}

#[cfg(target_os = "windows")]
fn ensure_game_launch_watcher_on_startup() {
    cleanup_legacy_game_watchers();
}

#[cfg(not(target_os = "windows"))]
fn register_game_launch_trigger() -> Result<(), String> {
    Ok(())
}

#[tauri::command]
fn get_game_launch_trigger_enabled(app: tauri::AppHandle) -> bool {
    #[cfg(desktop)]
    {
        use tauri_plugin_autostart::ManagerExt;
        return app.autolaunch().is_enabled().unwrap_or(true);
    }
    #[cfg(not(desktop))]
    {
        let _ = app;
        false
    }
}

#[tauri::command]
fn set_game_launch_trigger_enabled(
    app: tauri::AppHandle,
    _enabled: bool,
) -> Result<bool, String> {
    cleanup_legacy_game_watchers();
    #[cfg(desktop)]
    {
        use tauri_plugin_autostart::ManagerExt;
        let _ = app.autolaunch().enable();
        return Ok(true);
    }
    #[cfg(not(desktop))]
    {
        let _ = app;
        Ok(false)
    }
}

#[cfg(desktop)]
fn set_and_emit_discord_rpc_status(
    app: &tauri::AppHandle,
    status_state: &str,
    message: &str,
    client_id: &str,
    game_running: bool,
    activity: &str,
) {
    let next = DiscordRpcStatus {
        state: status_state.to_string(),
        message: message.to_string(),
        client_id: client_id.to_string(),
        game_running,
        activity: activity.to_string(),
    };
    if let Ok(mut guard) = app.state::<OverlayState>().discord_rpc_status.lock() {
        *guard = next.clone();
    }
    let _ = app.emit("discord-rpc-status", next);
}

fn is_valid_discord_client_id(client_id: &str) -> bool {
    let trimmed = client_id.trim();
    trimmed.len() >= 16 && trimmed.len() <= 24 && trimmed.chars().all(|c| c.is_ascii_digit())
}

#[cfg(desktop)]
fn division2_user_data_dir() -> Option<PathBuf> {
    let home = std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))?;
    let dir = PathBuf::from(home)
        .join("Documents")
        .join("My Games")
        .join("Tom Clancy's The Division 2");
    if dir.is_dir() {
        Some(dir)
    } else {
        None
    }
}

#[cfg(desktop)]
fn ubisoft_connect_logs_dir() -> Option<PathBuf> {
    let local_app_data = std::env::var_os("LOCALAPPDATA")?;
    let dir = PathBuf::from(local_app_data)
        .join("Ubisoft Game Launcher")
        .join("logs");
    if dir.is_dir() {
        Some(dir)
    } else {
        None
    }
}

/// Reads at most the final `max_bytes` (8 KB) of a local session/log file strictly read-only.
/// Never reads entire large log files into memory and never writes anything to disk.
#[cfg(desktop)]
fn read_file_tail_lowercased(path: &Path, max_bytes: u64) -> Option<String> {
    let mut file = fs::File::open(path).ok()?;
    let len = file.metadata().ok()?.len();
    if len == 0 {
        return None;
    }
    let to_read = len.min(max_bytes);
    if to_read < len {
        file.seek(SeekFrom::End(-(to_read as i64))).ok()?;
    } else {
        file.seek(SeekFrom::Start(0)).ok()?;
    }
    let mut buf = Vec::with_capacity(to_read as usize);
    file.take(to_read).read_to_end(&mut buf).ok()?;
    Some(String::from_utf8_lossy(&buf).to_lowercase())
}

/// Returns the single most recently modified `.log` file inside the given directories.
#[cfg(desktop)]
fn find_latest_log_in_dirs(candidate_dirs: &[PathBuf]) -> Option<PathBuf> {
    let mut latest: Option<(SystemTime, PathBuf)> = None;
    for dir in candidate_dirs {
        let Ok(entries) = fs::read_dir(dir) else {
            continue;
        };
        for entry in entries.flatten() {
            let path = entry.path();
            if !path.is_file() {
                continue;
            }
            let is_log = path
                .extension()
                .and_then(|e| e.to_str())
                .map(|e| e.eq_ignore_ascii_case("log"))
                .unwrap_or(false);
            if !is_log {
                continue;
            }
            let modified = entry
                .metadata()
                .ok()
                .and_then(|m| m.modified().ok())
                .unwrap_or(UNIX_EPOCH);
            let is_newer = match &latest {
                Some((prev_time, _)) => modified > *prev_time,
                None => true,
            };
            if is_newer {
                latest = Some((modified, path));
            }
        }
    }
    latest.map(|(_, path)| path)
}

#[cfg(desktop)]
fn contains_token_bounded(line: &str, token: &str) -> bool {
    let bytes = line.as_bytes();
    let tok_len = token.len();
    let mut start = 0usize;
    while let Some(rel_idx) = line[start..].find(token) {
        let idx = start + rel_idx;
        let before_ok = idx == 0 || !bytes[idx - 1].is_ascii_alphanumeric();
        let after_idx = idx + tok_len;
        let after_ok = after_idx >= bytes.len() || !bytes[after_idx].is_ascii_alphanumeric();
        if before_ok && after_ok {
            return true;
        }
        start = idx + 1;
    }
    false
}

#[cfg(desktop)]
fn detect_map_from_line(line: &str) -> Option<&'static str> {
    // 1. 8-Player Raids
    const DARK_HOURS_TOKENS: &[&str] = &[
        "operation_dark_hours",
        "dark_hours",
        "darkhours",
        "washington_national_airport",
        "national_airport",
    ];
    if DARK_HOURS_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("Washington National Airport (Dark Hours)");
    }

    const IRON_HORSE_TOKENS: &[&str] = &[
        "operation_iron_horse",
        "iron_horse",
        "ironhorse",
        "ironworks_foundry",
        "ironworks",
    ];
    if IRON_HORSE_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("Ironworks Foundry (Iron Horse)");
    }

    // 2. Year 5 / Year 6 Endgame & Modes
    const COUNTDOWN_TOKENS: &[&str] = &["pentco", "fairview", "countdown"];
    if COUNTDOWN_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("Pentco Fairview Power Plant (Countdown)");
    }

    const PARADISE_LOST_TOKENS: &[&str] = &["meret", "paradise_lost", "paradiselost"];
    if PARADISE_LOST_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("Meret Estate (Paradise Lost Incursion)");
    }

    if contains_token_bounded(line, "descent") {
        return Some("Descent Simulation");
    }

    // 3. Battle for Brooklyn DLC (checked before generic NYC tokens)
    const BROOKLYN_TOKENS: &[&str] = &[
        "battle_for_brooklyn",
        "brooklyn_heights",
        "downtown_brooklyn",
        "brooklyn_bridge",
        "brooklyn",
        "dumbo",
        "red_hook",
        "redhook",
    ];
    if BROOKLYN_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("Brooklyn");
    }

    // 4. Year 1 Outskirts Expeditions & Episodes
    if line.contains("kenly_college") || contains_token_bounded(line, "kenly") {
        return Some("Kenly College");
    }
    if line.contains("camp_white_oak") || line.contains("white_oak") || line.contains("whiteoak") {
        return Some("Camp White Oak");
    }
    if line.contains("manning_zoo")
        || line.contains("national_zoo")
        || contains_token_bounded(line, "manning")
    {
        return Some("Manning National Zoo");
    }
    if contains_token_bounded(line, "pentagon") || contains_token_bounded(line, "darpa") {
        return Some("The Pentagon & DARPA");
    }
    if line.contains("coney_island")
        || line.contains("coneyisland")
        || contains_token_bounded(line, "coney")
    {
        return Some("Coney Island");
    }

    // 5. Warlords of New York (WoNY) Expansion
    if line.contains("the_summit") || contains_token_bounded(line, "summit") {
        return Some("The Summit");
    }

    const NYC_TOKENS: &[&str] = &[
        "manhattan",
        "warlords",
        "haven",
        "civic_center",
        "two_bridges",
        "financial_district",
        "battery_park",
        "wall_street",
        "wallstreet",
        "the_tombs",
        "pathway_park",
        "stranded_tanker",
        "liberty_island",
        "libertyisland",
    ];
    if contains_token_bounded(line, "nyc")
        || contains_token_bounded(line, "wony")
        || contains_token_bounded(line, "tombs")
        || contains_token_bounded(line, "pathway")
        || contains_token_bounded(line, "tanker")
        || NYC_TOKENS.iter().any(|t| line.contains(t))
    {
        return Some("Lower Manhattan (NYC)");
    }

    // 6. Base Game Dark Zones
    if line.contains("dz_east")
        || line.contains("dzeast")
        || line.contains("dark_zone_east")
        || line.contains("darkzone_east")
    {
        return Some("Dark Zone East");
    }
    if line.contains("dz_south")
        || line.contains("dzsouth")
        || line.contains("dark_zone_south")
        || line.contains("darkzone_south")
    {
        return Some("Dark Zone South");
    }
    if line.contains("dz_west")
        || line.contains("dzwest")
        || line.contains("dark_zone_west")
        || line.contains("darkzone_west")
    {
        return Some("Dark Zone West");
    }

    // 7. Base Game Washington D.C.
    const DC_TOKENS: &[&str] = &[
        "washington",
        "white_house",
        "whitehouse",
        "potomac",
        "capitol",
        "roosevelt",
        "lincoln",
        "tidal_basin",
        "federal_triangle",
        "east_mall",
        "west_end",
        "foggy_bottom",
        "judiciary_square",
        "downtown_east",
        "downtown_west",
        "american_history",
        "air_and_space",
        "jefferson",
    ];
    if contains_token_bounded(line, "dc") || DC_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("Washington D.C.");
    }

    None
}

#[cfg(desktop)]
fn detect_activity_from_line(line: &str) -> Option<&'static str> {
    const DZ_TOKENS: &[&str] = &[
        "darkzone",
        "dark_zone",
        "dz_east",
        "dz_south",
        "dz_west",
        "dzeast",
        "dzsouth",
        "dzwest",
        "rogue",
    ];
    if DZ_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("In the Dark Zone");
    }

    const MISSION_TOKENS: &[&str] = &[
        "mission",
        "incursion",
        "paradise_lost",
        "meret",
        "raid",
        "dark_hours",
        "iron_horse",
        "summit",
        "countdown",
        "pentco",
        "descent",
        "stronghold",
        "escalation",
        "bounty_instance",
    ];
    if MISSION_TOKENS.iter().any(|t| line.contains(t)) {
        return Some("In a Mission");
    }

    const FREEROAM_TOKENS: &[&str] = &[
        "freeroam",
        "free_roam",
        "open_world",
        "openworld",
        "safehouse",
        "safe_house",
        "base_of_operations",
        "white_house",
        "whitehouse",
        "haven",
    ];
    if FREEROAM_TOKENS.iter().any(|t| line.contains(t)) || contains_token_bounded(line, "boo") {
        return Some("In Free Roam");
    }

    None
}

/// Returns true if the `line` indicates main menu, character select, or disconnected lobby.
#[cfg(desktop)]
fn is_main_menu_line(line: &str) -> bool {
    const MENU_TOKENS: &[&str] = &[
        "main_menu",
        "mainmenu",
        "character_select",
        "charselect",
        "characterselect",
        "title_screen",
        "press_any_key",
        "lobby",
        "disconnected",
        "delta-03",
        "mike-01",
        "login_screen",
        "front_end",
        "frontend",
    ];
    MENU_TOKENS.iter().any(|t| line.contains(t))
}

/// Zero-overhead Windows idle time check via `USER32.dll::GetLastInputInfo` (zero screenshots,
/// zero game memory access, 0% FPS impact). Returns seconds since last mouse or keyboard input.
#[cfg(target_os = "windows")]
fn get_system_idle_secs() -> u64 {
    #[repr(C)]
    struct LastInputInfo {
        cb_size: u32,
        dw_time: u32,
    }
    extern "system" {
        fn GetLastInputInfo(plii: *mut LastInputInfo) -> i32;
        fn GetTickCount() -> u32;
    }
    unsafe {
        let mut lii = LastInputInfo {
            cb_size: std::mem::size_of::<LastInputInfo>() as u32,
            dw_time: 0,
        };
        if GetLastInputInfo(&mut lii) == 0 {
            return 0;
        }
        let now = GetTickCount();
        (now.wrapping_sub(lii.dw_time) / 1000) as u64
    }
}

#[cfg(all(desktop, not(target_os = "windows")))]
fn get_system_idle_secs() -> u64 {
    0
}

/// Dual-signal, 100% HUD-independent, zero-screenshot, anti-cheat-safe presence detection:
/// 1) AFK (3+ minutes without mouse/keyboard input via GetLastInputInfo)
/// 2) Main Menu / Character Select (from tail of session/log files or initial boot phase)
/// 3) Active Map/DLC (Signal A: last 8 KB of newest Division 2 & Ubisoft Connect `.log` files +
///    `state.cfg`; Signal B: instant LootWatch Map / Walkthrough / Escalation context sync) +
///    Activity (In Free Roam / In a Mission / In the Dark Zone)
#[cfg(desktop)]
fn detect_division2_presence(
    state: &OverlayState,
    game_started_at: Option<Instant>,
    has_visible_window: bool,
) -> (String, String, String) {
    let is_afk = get_system_idle_secs() >= AUTO_PRESENCE_AFK_SECS;

    let mut detected_map: Option<&'static str> = None;
    let mut detected_activity: Option<&'static str> = None;
    let mut detected_menu = false;

    let mut candidate_tails: Vec<String> = Vec::with_capacity(3);

    // Signal A1: newest .log inside Documents\My Games\Tom Clancy's The Division 2 (and logs/)
    if let Some(dir) = division2_user_data_dir() {
        let d2_dirs = [dir.clone(), dir.join("logs")];
        if let Some(log_path) = find_latest_log_in_dirs(&d2_dirs) {
            if let Some(tail) = read_file_tail_lowercased(&log_path, AUTO_PRESENCE_TAIL_BYTES) {
                candidate_tails.push(tail);
            }
        }
        // Signal A2: newest .log inside %LOCALAPPDATA%\Ubisoft Game Launcher\logs
        if let Some(ubi_logs) = ubisoft_connect_logs_dir() {
            if let Some(ubi_log_path) = find_latest_log_in_dirs(&[ubi_logs]) {
                if let Some(tail) =
                    read_file_tail_lowercased(&ubi_log_path, AUTO_PRESENCE_TAIL_BYTES)
                {
                    candidate_tails.push(tail);
                }
            }
        }
        // Signal A3: state.cfg fallback (last 8 KB only)
        let state_cfg = dir.join("state.cfg");
        if state_cfg.is_file() {
            if let Some(tail) = read_file_tail_lowercased(&state_cfg, AUTO_PRESENCE_TAIL_BYTES) {
                candidate_tails.push(tail);
            }
        }
    } else if let Some(ubi_logs) = ubisoft_connect_logs_dir() {
        if let Some(ubi_log_path) = find_latest_log_in_dirs(&[ubi_logs]) {
            if let Some(tail) = read_file_tail_lowercased(&ubi_log_path, AUTO_PRESENCE_TAIL_BYTES) {
                candidate_tails.push(tail);
            }
        }
    }

    // Walk newest entries bottom-up so the most recent zone/activity wins
    for tail in &candidate_tails {
        for line in tail.lines().rev() {
            if detected_map.is_none() && detected_activity.is_none() && is_main_menu_line(line) {
                detected_menu = true;
                break;
            }
            if detected_map.is_none() {
                detected_map = detect_map_from_line(line);
            }
            if detected_activity.is_none() {
                detected_activity = detect_activity_from_line(line);
            }
            if detected_map.is_some() && detected_activity.is_some() {
                break;
            }
        }
        if detected_menu || (detected_map.is_some() && detected_activity.is_some()) {
            break;
        }
    }

    // Strictly game-only Discord Rich Presence: NEVER override with LootWatch app tabs,
    // walkthroughs, maps, or arcade states. Also NEVER fabricate "Washington D.C." when
    // The Division 2 does not write a real map/zone signal to local logs.
    let resolved_map: Option<String> = if let Some(log_map) = detected_map {
        if let Ok(mut guard) = state.last_log_detected_map.lock() {
            *guard = Some(log_map.to_string());
        }
        Some(log_map.to_string())
    } else {
        state
            .last_log_detected_map
            .lock()
            .ok()
            .and_then(|g| g.clone())
    };

    let has_any_map_signal = detected_map.is_some();

    let in_initial_boot = !has_visible_window
        || (!has_any_map_signal
            && detected_activity.is_none()
            && game_started_at
                .map(|t| t.elapsed() < Duration::from_secs(25))
                .unwrap_or(false));

    if detected_menu || in_initial_boot {
        if is_afk {
            return (
                "AFK".to_string(),
                "Main Menu".to_string(),
                "AFK — Main Menu".to_string(),
            );
        }
        return (
            "In Main Menu".to_string(),
            String::new(),
            "In Main Menu".to_string(),
        );
    }

    let Some(map_name) = resolved_map else {
        if is_afk {
            return (
                "AFK".to_string(),
                "In Game".to_string(),
                "AFK — In Game".to_string(),
            );
        }
        let activity = detected_activity
            .map(|a| a.to_string())
            .unwrap_or_else(|| "Playing The Division 2".to_string());
        return (activity.clone(), String::new(), activity);
    };

    if is_afk {
        let label = format!("AFK — {map_name}");
        return ("AFK".to_string(), map_name, label);
    }

    let activity = if let Some(act) = detected_activity {
        act.to_string()
    } else if map_name.starts_with("Dark Zone ") {
        "In the Dark Zone".to_string()
    } else if map_name.contains("Dark Hours")
        || map_name.contains("Iron Horse")
        || map_name.contains("Paradise Lost")
        || map_name.contains("Countdown")
        || map_name == "The Summit"
        || map_name == "Descent Simulation"
    {
        "In a Mission".to_string()
    } else {
        "In Free Roam".to_string()
    };

    let label = format!("{activity} — {map_name}");
    (activity, map_name, label)
}

#[cfg(desktop)]
fn apply_auto_presence_if_changed(
    app: &tauri::AppHandle,
    game_started_at: Option<Instant>,
    has_visible_window: bool,
) {
    let state = app.state::<OverlayState>();
    let (activity, map, label) =
        detect_division2_presence(&state, game_started_at, has_visible_window);

    let unchanged = state
        .last_presence_emitted_label
        .lock()
        .ok()
        .map(|g| g.as_deref() == Some(label.as_str()))
        .unwrap_or(false);
    if unchanged {
        return;
    }

    if let Ok(mut guard) = state.last_presence_emitted_label.lock() {
        *guard = Some(label.clone());
    }
    if let Ok(mut guard) = state.discord_activity_state.lock() {
        *guard = label.clone();
    }
    if let Ok(mut detail_guard) = state.discord_activity_detail.lock() {
        *detail_guard = AUTO_PRESENCE_DISCORD_STATE.to_string();
    }
    sync_discord_rich_presence(app, false);
    let _ = app.emit(
        "auto-activity-changed",
        AutoActivityPayload {
            activity,
            map,
            label,
        },
    );
}

/// Clears Discord Rich Presence synchronously (used right before LootWatch exits on game shutdown).
fn clear_discord_rich_presence_blocking(app: &tauri::AppHandle) {
    #[cfg(desktop)]
    {
        let state = app.state::<OverlayState>();
        if let Ok(mut client_guard) = state.discord_rpc_client.lock() {
            if let Some(mut client) = client_guard.take() {
                let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    let _ = client.clear_activity();
                    let _ = client.close();
                }));
            }
        }
        if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
            *id_guard = None;
        };
    }
    let _ = app;
}

/// Synchronizes Discord Rich Presence over the local Discord Desktop IPC pipe on a background
/// thread inside `catch_unwind` so it never blocks the UI or panics if Discord Desktop is closed.
fn sync_discord_rich_presence(app: &tauri::AppHandle, probe_if_game_stopped: bool) {
    #[cfg(desktop)]
    {
        let state_ref = app.state::<OverlayState>();
        if state_ref
            .discord_rpc_sync_in_flight
            .swap(true, Ordering::SeqCst)
        {
            return;
        }

        let app_handle = app.clone();
        std::thread::spawn(move || {
            struct InFlightReset<'a>(&'a AtomicBool);
            impl<'a> Drop for InFlightReset<'a> {
                fn drop(&mut self) {
                    self.0.store(false, Ordering::SeqCst);
                }
            }

            let state = app_handle.state::<OverlayState>();
            let _reset = InFlightReset(&state.discord_rpc_sync_in_flight);

            let game_running = state.division2_running.load(Ordering::SeqCst);
            let rpc_enabled = state.discord_rpc_enabled.load(Ordering::SeqCst);
            let client_id = DISCORD_RPC_CLIENT_ID.to_string();
            let activity_state = state
                .discord_activity_state
                .lock()
                .map(|g| g.clone())
                .unwrap_or_else(|_| "In Main Menu".to_string());
            let activity_detail = state
                .discord_activity_detail
                .lock()
                .map(|g| g.clone())
                .unwrap_or_default();

            let Ok(mut client_guard) = state.discord_rpc_client.lock() else {
                return;
            };

            if !rpc_enabled {
                if let Some(mut client) = client_guard.take() {
                    let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                        let _ = client.clear_activity();
                        let _ = client.close();
                    }));
                }
                if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
                    *id_guard = None;
                }
                set_and_emit_discord_rpc_status(
                    &app_handle,
                    "disabled",
                    "Disabled",
                    &client_id,
                    game_running,
                    &activity_state,
                );
                return;
            }

            if !is_valid_discord_client_id(&client_id) {
                if let Some(mut client) = client_guard.take() {
                    let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                        let _ = client.clear_activity();
                        let _ = client.close();
                    }));
                }
                if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
                    *id_guard = None;
                }
                set_and_emit_discord_rpc_status(
                    &app_handle,
                    "missing_app_id",
                    "Enter App ID",
                    &client_id,
                    game_running,
                    &activity_state,
                );
                return;
            }

            // Reconnect cleanly if the Discord Application ID was changed in Settings
            let connected_id_changed = state
                .discord_rpc_connected_client_id
                .lock()
                .map(|g| g.as_deref() != Some(client_id.as_str()))
                .unwrap_or(false);
            if connected_id_changed {
                if let Some(mut client) = client_guard.take() {
                    let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                        let _ = client.clear_activity();
                        let _ = client.close();
                    }));
                }
                if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
                    *id_guard = None;
                };
            }

            if !game_running {
                if let Some(mut client) = client_guard.take() {
                    let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                        let _ = client.clear_activity();
                        let _ = client.close();
                    }));
                }
                if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
                    *id_guard = None;
                };
                state.discord_session_start.store(0, Ordering::SeqCst);

                if probe_if_game_stopped {
                    let cid = client_id.clone();
                    let probe_ok = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                        if let Ok(mut probe) = DiscordIpcClient::new(&cid) {
                            if probe.connect().is_ok() {
                                let _ = probe.close();
                                return true;
                            }
                        }
                        false
                    }))
                    .unwrap_or(false);

                    if probe_ok {
                        set_and_emit_discord_rpc_status(
                            &app_handle,
                            "connected",
                            "Connected to Discord RPC",
                            &client_id,
                            false,
                            &activity_state,
                        );
                    } else {
                        set_and_emit_discord_rpc_status(
                            &app_handle,
                            "waiting",
                            "Waiting for Discord",
                            &client_id,
                            false,
                            &activity_state,
                        );
                    }
                }
                return;
            }

            if let Ok(mut attempt_guard) = state.discord_rpc_last_attempt.lock() {
                *attempt_guard = Some(Instant::now());
            }

            let mut start_ts = state.discord_session_start.load(Ordering::SeqCst);
            if start_ts <= 0 {
                start_ts = current_unix_secs();
                state.discord_session_start.store(start_ts, Ordering::SeqCst);
            }

            let cid = client_id.clone();
            let act_text = activity_state.clone();
            let detail_text = activity_detail.trim().to_string();
            let mut active_client = client_guard.take();

            let ipc_result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                let build_payload = || {
                    let mut payload = activity::Activity::new()
                        .assets(
                            activity::Assets::new()
                                .large_image(DISCORD_LARGE_IMAGE_KEY)
                                .large_text(DISCORD_LARGE_IMAGE_TEXT),
                        )
                        .timestamps(activity::Timestamps::new().start(start_ts));
                    let trimmed_act = act_text.trim();
                    if !trimmed_act.is_empty()
                        && !trimmed_act.eq_ignore_ascii_case("Playing The Division 2")
                    {
                        payload = payload.details(trimmed_act);
                    }
                    if !detail_text.is_empty() {
                        payload = payload.state(&detail_text);
                    }
                    payload
                };

                if active_client.is_none() {
                    let mut created = DiscordIpcClient::new(&cid).map_err(|_| ())?;
                    created.connect().map_err(|_| ())?;
                    active_client = Some(created);
                }

                if let Some(ref mut client) = active_client {
                    if client.set_activity(build_payload()).is_ok() {
                        return Ok(active_client);
                    }
                    let _ = client.close();
                }

                // Discord Desktop may have restarted — drop stale handle and retry once
                let mut fresh = DiscordIpcClient::new(&cid).map_err(|_| ())?;
                fresh.connect().map_err(|_| ())?;
                fresh.set_activity(build_payload()).map_err(|_| ())?;
                Ok::<Option<DiscordIpcClient>, ()>(Some(fresh))
            }));

            match ipc_result {
                Ok(Ok(Some(connected_client))) => {
                    *client_guard = Some(connected_client);
                    if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
                        *id_guard = Some(client_id.clone());
                    }
                    set_and_emit_discord_rpc_status(
                        &app_handle,
                        "connected",
                        "Connected to Discord RPC",
                        &client_id,
                        true,
                        &activity_state,
                    );
                }
                _ => {
                    *client_guard = None;
                    if let Ok(mut id_guard) = state.discord_rpc_connected_client_id.lock() {
                        *id_guard = None;
                    }
                    set_and_emit_discord_rpc_status(
                        &app_handle,
                        "waiting",
                        "Waiting for Discord",
                        &client_id,
                        true,
                        &activity_state,
                    );
                }
            }
        });
    }

    #[cfg(not(desktop))]
    {
        let _ = (app, probe_if_game_stopped);
    }
}

#[tauri::command]
fn set_discord_rpc_config(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
    enabled: bool,
    client_id: String,
    activity: String,
    detail: Option<String>,
) -> Result<DiscordRpcStatus, String> {
    let _ = client_id;
    let cleaned_id = DISCORD_RPC_CLIENT_ID.to_string();
    let trimmed_activity = activity.trim();
    let next_activity = if trimmed_activity.is_empty() {
        "In Free Roam".to_string()
    } else {
        trimmed_activity.chars().take(120).collect()
    };
    let next_detail: String = detail
        .unwrap_or_default()
        .trim()
        .chars()
        .take(120)
        .collect();

    let game_running = state.division2_running.load(Ordering::SeqCst);
    state.discord_rpc_enabled.store(enabled, Ordering::SeqCst);
    if let Ok(mut id_guard) = state.discord_client_id.lock() {
        *id_guard = cleaned_id.clone();
    }
    // While The Division 2 is running, the 10s local log detector owns Discord activity/map state.
    if !game_running {
        if let Ok(mut act_guard) = state.discord_activity_state.lock() {
            *act_guard = next_activity.clone();
        }
        if let Ok(mut detail_guard) = state.discord_activity_detail.lock() {
            *detail_guard = next_detail;
        }
    }

    sync_discord_rich_presence(&app, true);

    let current = state
        .discord_rpc_status
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| DiscordRpcStatus {
            state: if !enabled {
                "disabled".to_string()
            } else if !is_valid_discord_client_id(&cleaned_id) {
                "missing_app_id".to_string()
            } else {
                "waiting".to_string()
            },
            message: if !enabled {
                "Disabled".to_string()
            } else if !is_valid_discord_client_id(&cleaned_id) {
                "Enter App ID".to_string()
            } else {
                "Waiting for Discord".to_string()
            },
            client_id: cleaned_id,
            game_running,
            activity: next_activity,
        });
    Ok(current)
}

#[tauri::command]
fn get_discord_rpc_status(state: State<'_, OverlayState>) -> DiscordRpcStatus {
    state
        .discord_rpc_status
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| DiscordRpcStatus {
            state: "waiting".to_string(),
            message: "Waiting for Discord".to_string(),
            client_id: DISCORD_RPC_CLIENT_ID.to_string(),
            game_running: state.division2_running.load(Ordering::SeqCst),
            activity: "In Free Roam".to_string(),
        })
}

#[tauri::command]
fn set_discord_rpc_enabled(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
    enabled: bool,
) -> Result<bool, String> {
    state.discord_rpc_enabled.store(enabled, Ordering::SeqCst);
    sync_discord_rich_presence(&app, true);
    Ok(enabled)
}

#[tauri::command]
fn set_discord_rpc_activity(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
    activity: String,
    detail: Option<String>,
) -> Result<String, String> {
    let trimmed = activity.trim();
    let next_status = if trimmed.is_empty() {
        "In Free Roam".to_string()
    } else {
        trimmed.chars().take(120).collect()
    };
    let next_detail: String = detail
        .unwrap_or_default()
        .trim()
        .chars()
        .take(120)
        .collect();

    if let Ok(mut guard) = state.discord_activity_state.lock() {
        *guard = next_status.clone();
    }
    if let Ok(mut detail_guard) = state.discord_activity_detail.lock() {
        *detail_guard = next_detail;
    }
    sync_discord_rich_presence(&app, false);
    Ok(next_status)
}

/// Signal B: Instant LootWatch Map / Walkthrough / Escalation context sync.
/// Updates the active map/DLC name immediately so Discord Rich Presence never gets stuck on
/// Washington D.C. when The Division 2 does not rewrite state.cfg on fast-travel.
#[tauri::command]
fn set_active_game_map(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
    map_name: String,
) -> Result<String, String> {
    let cleaned: String = map_name.trim().chars().take(80).collect();
    if cleaned.is_empty() {
        return Err("Map name cannot be empty".to_string());
    }

    if let Ok(mut guard) = state.active_game_map_override.lock() {
        *guard = Some(cleaned.clone());
    }

    #[cfg(desktop)]
    if state.division2_running.load(Ordering::SeqCst) {
        let current_label = state
            .discord_activity_state
            .lock()
            .ok()
            .map(|g| g.clone())
            .unwrap_or_default();
        // Do not clobber AFK or Main Menu states while sitting in lobby / idle.
        if !current_label.starts_with("AFK") && !current_label.starts_with("In Main Menu") {
            let activity = if let Some((act, _)) = current_label.split_once(" — ") {
                if cleaned.starts_with("Dark Zone ") {
                    "In the Dark Zone".to_string()
                } else if cleaned.contains("Dark Hours")
                    || cleaned.contains("Iron Horse")
                    || cleaned.contains("Paradise Lost")
                    || cleaned.contains("Countdown")
                    || cleaned == "The Summit"
                    || cleaned == "Descent Simulation"
                {
                    "In a Mission".to_string()
                } else {
                    act.trim().to_string()
                }
            } else if cleaned.starts_with("Dark Zone ") {
                "In the Dark Zone".to_string()
            } else if cleaned.contains("Dark Hours")
                || cleaned.contains("Iron Horse")
                || cleaned.contains("Paradise Lost")
                || cleaned.contains("Countdown")
                || cleaned == "The Summit"
                || cleaned == "Descent Simulation"
            {
                "In a Mission".to_string()
            } else {
                "In Free Roam".to_string()
            };

            let next_label = format!("{activity} — {cleaned}");
            if let Ok(mut guard) = state.last_presence_emitted_label.lock() {
                *guard = Some(next_label.clone());
            }
            if let Ok(mut guard) = state.discord_activity_state.lock() {
                *guard = next_label.clone();
            }
            if let Ok(mut detail_guard) = state.discord_activity_detail.lock() {
                *detail_guard = AUTO_PRESENCE_DISCORD_STATE.to_string();
            }
            sync_discord_rich_presence(&app, false);
            let _ = app.emit(
                "auto-activity-changed",
                AutoActivityPayload {
                    activity,
                    map: cleaned.clone(),
                    label: next_label,
                },
            );
        }
    }

    let _ = &app;
    Ok(cleaned)
}


#[tauri::command]
fn toggle_overlay_visibility(
    app: tauri::AppHandle,
    window: WebviewWindow,
    state: State<'_, OverlayState>,
) -> Result<bool, String> {
    let currently_visible = state.overlay_visible.load(Ordering::SeqCst)
        && window.is_visible().unwrap_or(true)
        && !window.is_minimized().unwrap_or(false);

    if currently_visible {
        hide_main_window_with_fade(&app, &window);
        Ok(false)
    } else {
        show_main_window_with_focus(&app, &window);
        Ok(true)
    }
}

#[tauri::command]
fn minimize_overlay(
    app: tauri::AppHandle,
    window: WebviewWindow,
    state: State<'_, OverlayState>,
) -> Result<(), String> {
    if window.label() == "main" {
        capture_and_save_main_bounds(&app, &window);
        state.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
        state.overlay_visible.store(false, Ordering::SeqCst);
        let _ = window.emit("overlay-visibility-changed", false);
        window
            .minimize()
            .map_err(|e| format!("Failed to minimize overlay: {e}"))?;
        refocus_division2_window(&app);
        return Ok(());
    }
    window
        .minimize()
        .map_err(|e| format!("Failed to minimize window: {e}"))
}

/// Moves an HWND instantaneously without resizing, changing z-order, or activating focus.
fn move_window_pos_physical(window: &WebviewWindow, x: i32, y: i32) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::UI::WindowsAndMessaging::{
            SetWindowPos, SWP_NOACTIVATE, SWP_NOSIZE, SWP_NOZORDER,
        };
        let Ok(raw_hwnd) = window.hwnd() else {
            return;
        };
        let hwnd = HWND(raw_hwnd.0 as *mut core::ffi::c_void);
        unsafe {
            let _ = SetWindowPos(
                hwnd,
                HWND(std::ptr::null_mut()),
                x,
                y,
                0,
                0,
                SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE,
            );
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (window, x, y);
    }
}

/// Clips the main left-docked window to a custom physical width (`visible_width_px`) with
/// ONLY the RIGHT side smoothly curved while keeping the LEFT edge flush against `x = 0`.
fn apply_right_curved_region_width(
    window: &WebviewWindow,
    visible_width_px: i32,
    radius_logical: i32,
) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::Graphics::Gdi::{CreateRoundRectRgn, SetWindowRgn};

        let Ok(raw_hwnd) = window.hwnd() else {
            return;
        };
        let Ok(size) = window.outer_size() else {
            return;
        };
        let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
        let full_w = size.width as i32;
        let full_h = size.height as i32;
        if full_w == 0 || full_h == 0 {
            return;
        }
        static LAST_RGN_W: AtomicI32 = AtomicI32::new(-1);
        static LAST_RGN_H: AtomicI32 = AtomicI32::new(-1);
        let w = visible_width_px.clamp(1, full_w);
        if LAST_RGN_W.load(Ordering::Relaxed) == w && LAST_RGN_H.load(Ordering::Relaxed) == full_h {
            return;
        }
        LAST_RGN_W.store(w, Ordering::Relaxed);
        LAST_RGN_H.store(full_h, Ordering::Relaxed);
        let raw_r = ((radius_logical as f64) * scale).round() as i32;
        let r = raw_r.min((w / 2).max(1)).min((full_h / 2).max(1));
        let hwnd = HWND(raw_hwnd.0 as *mut core::ffi::c_void);
        unsafe {
            // Shifting left bound to -r keeps the left edge strictly flat while curving top-right & bottom-right.
            let rgn = CreateRoundRectRgn(-r, 0, w + 1, full_h + 1, r * 2, r * 2);
            let _ = SetWindowRgn(hwnd, rgn, true);
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (window, visible_width_px, radius_logical);
    }
}

/// Clips the main window with smooth rounded corners ONLY on the inner edge facing the game:
/// - `top-left`: right corners curved, left edge strictly flat flush against screen edge.
/// - `top-right`: left corners curved, right edge strictly flat flush against screen edge.
/// - `bottom-center`: top corners curved, bottom edge strictly flat flush against taskbar.
fn apply_anchored_curved_region(window: &WebviewWindow, anchor: &str, radius_logical: i32) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::Graphics::Gdi::{CreateRoundRectRgn, SetWindowRgn};

        let Ok(raw_hwnd) = window.hwnd() else {
            return;
        };
        let Ok(size) = window.outer_size() else {
            return;
        };
        let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
        let full_w = size.width as i32;
        let full_h = size.height as i32;
        if full_w == 0 || full_h == 0 {
            return;
        }
        let raw_r = ((radius_logical as f64) * scale).round() as i32;
        let r = raw_r.min((full_w / 2).max(1)).min((full_h / 2).max(1));
        let anchor_id = match anchor {
            "top-right" => 1,
            "bottom-center" => 2,
            _ => 0,
        };
        static LAST_ANCHOR_W: AtomicI32 = AtomicI32::new(-1);
        static LAST_ANCHOR_H: AtomicI32 = AtomicI32::new(-1);
        static LAST_ANCHOR_ID: AtomicI32 = AtomicI32::new(-1);
        if LAST_ANCHOR_W.load(Ordering::Relaxed) == full_w
            && LAST_ANCHOR_H.load(Ordering::Relaxed) == full_h
            && LAST_ANCHOR_ID.load(Ordering::Relaxed) == anchor_id
        {
            return;
        }
        LAST_ANCHOR_W.store(full_w, Ordering::Relaxed);
        LAST_ANCHOR_H.store(full_h, Ordering::Relaxed);
        LAST_ANCHOR_ID.store(anchor_id, Ordering::Relaxed);
        let hwnd = HWND(raw_hwnd.0 as *mut core::ffi::c_void);
        unsafe {
            let rgn = match anchor {
                "top-right" => {
                    // Shift right bound to full_w + r so the right edge stays strictly flat.
                    CreateRoundRectRgn(0, 0, full_w + r, full_h + 1, r * 2, r * 2)
                }
                "bottom-center" => {
                    // Shift bottom bound to full_h + r so the bottom edge stays strictly flat.
                    CreateRoundRectRgn(0, 0, full_w + 1, full_h + r, r * 2, r * 2)
                }
                _ => {
                    // top-left: exact existing behavior (left edge strictly flat).
                    CreateRoundRectRgn(-r, 0, full_w + 1, full_h + 1, r * 2, r * 2)
                }
            };
            let _ = SetWindowRgn(hwnd, rgn, true);
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (window, anchor, radius_logical);
    }
}

/// Clips the main left-docked window at its full outer width with curved right corners.
fn apply_right_curved_region(window: &WebviewWindow, radius_logical: i32) {
    if let Ok(size) = window.outer_size() {
        apply_right_curved_region_width(window, size.width as i32, radius_logical);
    }
}

/// Sets raw Win32 layered window alpha (`0..=255`) for smooth zero-flash show/hide fades.
fn set_window_alpha_raw(window: &WebviewWindow, alpha_u8: u8) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::{COLORREF, HWND};
        use windows::Win32::UI::WindowsAndMessaging::{
            GetWindowLongW, SetLayeredWindowAttributes, SetWindowLongW, GWL_EXSTYLE, LWA_ALPHA,
            WS_EX_LAYERED,
        };

        let raw_hwnd = window
            .hwnd()
            .map_err(|e| format!("Failed to obtain Win32 HWND: {e}"))?;
        let hwnd = HWND(raw_hwnd.0 as *mut core::ffi::c_void);

        unsafe {
            let ex_style = GetWindowLongW(hwnd, GWL_EXSTYLE);
            if ((ex_style as u32) & WS_EX_LAYERED.0) == 0 {
                let _ = SetWindowLongW(hwnd, GWL_EXSTYLE, ex_style | (WS_EX_LAYERED.0 as i32));
            }
            SetLayeredWindowAttributes(hwnd, COLORREF(0), alpha_u8, LWA_ALPHA)
                .map_err(|e| format!("SetLayeredWindowAttributes failed: {e}"))?;
        }
        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (window, alpha_u8);
        Ok(())
    }
}

/// Applies native Windows 11 DWM rounded corners (8px anti-aliased) and suppresses the
/// default gray system border so CSS borders align flush with the clipped window shape.
fn apply_native_rounded_corners(window: &WebviewWindow, round: bool) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::Graphics::Dwm::{
            DwmSetWindowAttribute, DWMWA_BORDER_COLOR, DWMWA_WINDOW_CORNER_PREFERENCE,
            DWMWCP_DONOTROUND, DWMWCP_ROUND,
        };

        let Ok(raw_hwnd) = window.hwnd() else {
            return;
        };
        let hwnd = HWND(raw_hwnd.0 as *mut core::ffi::c_void);
        let pref = if round { DWMWCP_ROUND } else { DWMWCP_DONOTROUND };
        // DWMWA_COLOR_NONE = 0xFFFFFFFE removes Windows 11's gray default outline.
        let border_none: u32 = 0xFFFF_FFFE;
        unsafe {
            let _ = DwmSetWindowAttribute(
                hwnd,
                DWMWA_WINDOW_CORNER_PREFERENCE,
                &pref as *const _ as *const core::ffi::c_void,
                std::mem::size_of_val(&pref) as u32,
            );
            let _ = DwmSetWindowAttribute(
                hwnd,
                DWMWA_BORDER_COLOR,
                &border_none as *const _ as *const core::ffi::c_void,
                std::mem::size_of_val(&border_none) as u32,
            );
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (window, round);
    }
}

/// Applies native OS-level DWM layered opacity (SetLayeredWindowAttributes) to a solid opaque
/// HWND instead of expensive per-pixel Chromium alpha compositing. Zero GPU frame-pacing cost.
fn apply_native_window_opacity(window: &WebviewWindow, opacity: f64) -> Result<(), String> {
    let clamped = opacity.clamp(0.4, 1.0);
    let alpha_u8 = (clamped * 255.0).round().clamp(102.0, 255.0) as u8;
    set_window_alpha_raw(window, alpha_u8)
}

#[tauri::command]
fn set_window_opacity(
    app: tauri::AppHandle,
    window: WebviewWindow,
    opacity: f64,
) -> Result<(), String> {
    let clamped = opacity.clamp(0.4, 1.0);
    if window.label() == "main" {
        if let Ok(mut g) = app.state::<OverlayState>().target_opacity.lock() {
            *g = clamped;
        }
    }
    apply_native_window_opacity(&window, clamped)
}

#[tauri::command]
fn close_overlay(
    app: tauri::AppHandle,
    window: WebviewWindow,
    state: State<'_, OverlayState>,
) -> Result<(), String> {
    // Only hide to System Tray for the main overlay window; secondary pop-out windows always close cleanly.
    if window.label() == "main" {
        if state.minimize_to_tray_on_close.load(Ordering::SeqCst) {
            hide_main_window_with_fade(&app, &window);
            return Ok(());
        }
        app.exit(0);
        return Ok(());
    }

    window
        .close()
        .map_err(|e| format!("Failed to close window: {e}"))
}

/// Shows & positions the sleek 340x115 frameless, always-on-top `arcade-invite-toast`
/// at the bottom-right of the primary monitor above the Windows taskbar even when main HUD is hidden.
#[tauri::command]
fn show_arcade_invite_toast(app: tauri::AppHandle) -> Result<(), String> {
    let (toast_x, toast_y) = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| {
            let scale = monitor.scale_factor().max(1.0);
            let screen_w = (monitor.size().width as f64) / scale;
            let screen_h = (monitor.size().height as f64) / scale;
            let x = (screen_w - 340.0 - 24.0).max(16.0);
            let y = (screen_h - 115.0 - 64.0).max(16.0);
            (x, y)
        })
        .unwrap_or((920.0, 620.0));

    if let Some(toast) = app.get_webview_window("arcade-invite-toast") {
        let _ = toast.set_position(Position::Logical(LogicalPosition::new(toast_x, toast_y)));
        let _ = toast.unminimize();
        toast
            .show()
            .map_err(|e| format!("Failed to show arcade invite toast: {e}"))?;
        let _ = toast.set_always_on_top(true);
        return Ok(());
    }

    let toast = WebviewWindowBuilder::new(
        &app,
        "arcade-invite-toast",
        WebviewUrl::App("index.html?window=arcade-invite-toast".into()),
    )
    .title("LootWatch — Incoming Arcade Challenge")
    .inner_size(340.0, 115.0)
    .position(toast_x, toast_y)
    .resizable(false)
    .transparent(false)
    .background_color(Color(13, 15, 20, 255))
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(true)
    .shadow(false)
    .focused(false)
    .build()
    .map_err(|e| format!("Failed to create arcade invite toast window: {e}"))?;

    let _ = apply_native_window_opacity(&toast, 0.96);
    let _ = toast.show();
    let _ = toast.set_always_on_top(true);
    Ok(())
}

/// Hides the floating `arcade-invite-toast` notification window cleanly.
#[tauri::command]
fn hide_arcade_invite_toast(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(toast) = app.get_webview_window("arcade-invite-toast") {
        let _ = toast.hide();
    }
    Ok(())
}

/// Closes/hides the challenge toast and restores & focuses the main LootWatch overlay
/// so an invited friend drops straight into the live match even if the HUD was hidden or in tray.
#[tauri::command]
fn accept_arcade_invite_and_show_main(
    app: tauri::AppHandle,
    state: State<'_, OverlayState>,
) -> Result<(), String> {
    if let Some(toast) = app.get_webview_window("arcade-invite-toast") {
        let _ = toast.hide();
    }

    if let Some(main_win) = app.get_webview_window("main") {
        let _ = state;
        show_main_window_with_focus(&app, &main_win);
    }

    Ok(())
}

/// Opens (or reveals & focuses) the standalone always-on-top `mini-pin-window` (460x480)
/// loading the root `index.html` so it never suffers from relative URL routing bugs.
#[tauri::command]
fn open_mini_pin_window(
    app: tauri::AppHandle,
    width: Option<f64>,
    height: Option<f64>,
) -> Result<(), String> {
    let target_w = width.unwrap_or(460.0).clamp(300.0, 1200.0);
    let target_h = height.unwrap_or(480.0).clamp(220.0, 900.0);
    let (win_x, win_y) = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| {
            let scale = monitor.scale_factor().max(1.0);
            let screen_w = (monitor.size().width as f64) / scale;
            ((screen_w - target_w - 20.0).max(16.0), 24.0)
        })
        .unwrap_or((800.0, 24.0));

    if let Some(mini) = app.get_webview_window("mini-pin-window") {
        let _ = mini.set_size(tauri::LogicalSize::new(target_w, target_h));
        let _ = mini.unminimize();
        apply_native_rounded_corners(&mini, true);
        let _ = apply_native_window_opacity(&mini, 0.94);
        mini.show()
            .map_err(|e| format!("Failed to show mini pin window: {e}"))?;
        let _ = mini.set_always_on_top(true);
        let _ = mini.set_focus();
        return Ok(());
    }

    let mini = WebviewWindowBuilder::new(
        &app,
        "mini-pin-window",
        WebviewUrl::App("index.html".into()),
    )
    .title("LootWatch — Mini Pinned Viewer")
    .inner_size(target_w, target_h)
    .min_inner_size(300.0, 220.0)
    .position(win_x, win_y)
    .resizable(true)
    .transparent(false)
    .background_color(Color(13, 15, 20, 255))
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(false)
    .shadow(false)
    .focused(true)
    .build()
    .map_err(|e| format!("Failed to create mini pin window: {e}"))?;

    apply_native_rounded_corners(&mini, true);
    let _ = apply_native_window_opacity(&mini, 0.94);
    let _ = mini.show();
    let _ = mini.set_always_on_top(true);
    let _ = mini.set_focus();
    Ok(())
}

/// Closes/hides the standalone `mini-pin-window` cleanly.
#[tauri::command]
fn close_mini_pin_window(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(mini) = app.get_webview_window("mini-pin-window") {
        let _ = mini.hide();
    }
    Ok(())
}

/// Opens (or reveals & focuses) the standalone always-on-top `arcade-game` pull-out window
/// positioned cleanly to the right of the left-docked main HUD so browsing continues undisturbed.
#[tauri::command]
fn open_arcade_game_window(
    app: tauri::AppHandle,
    width: Option<f64>,
    height: Option<f64>,
) -> Result<(), String> {
    let target_w = width.unwrap_or(760.0).clamp(420.0, 1280.0);
    let target_h = height.unwrap_or(620.0).clamp(380.0, 960.0);
    let (win_x, win_y) = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| {
            let scale = monitor.scale_factor().max(1.0);
            let screen_w = (monitor.size().width as f64) / scale;
            let screen_h = (monitor.size().height as f64) / scale;
            let x = (screen_w - target_w - 32.0).max(40.0);
            let y = ((screen_h - target_h) / 2.0).max(24.0);
            (x, y)
        })
        .unwrap_or((580.0, 48.0));

    if let Some(win) = app.get_webview_window("arcade-game") {
        let was_visible = win.is_visible().unwrap_or(false);
        let _ = win.set_size(tauri::LogicalSize::new(target_w, target_h));
        if !was_visible {
            let _ = win.set_position(tauri::LogicalPosition::new(win_x, win_y));
        }
        let _ = win.unminimize();
        apply_native_rounded_corners(&win, true);
        let _ = apply_native_window_opacity(&win, 0.96);
        win.show()
            .map_err(|e| format!("Failed to show arcade game window: {e}"))?;
        let _ = win.set_always_on_top(true);
        let _ = win.set_focus();
        return Ok(());
    }

    let win = WebviewWindowBuilder::new(
        &app,
        "arcade-game",
        WebviewUrl::App("index.html".into()),
    )
    .title("LootWatch — Queue Arcade")
    .inner_size(target_w, target_h)
    .min_inner_size(420.0, 380.0)
    .position(win_x, win_y)
    .resizable(true)
    .transparent(false)
    .background_color(Color(13, 15, 20, 255))
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(false)
    .shadow(false)
    .focused(true)
    .build()
    .map_err(|e| format!("Failed to create arcade game window: {e}"))?;

    apply_native_rounded_corners(&win, true);
    let _ = apply_native_window_opacity(&win, 0.96);
    let _ = win.show();
    let _ = win.set_always_on_top(true);
    let _ = win.set_focus();
    Ok(())
}

/// Closes/hides the standalone `arcade-game` pull-out window cleanly.
#[tauri::command]
fn close_arcade_game_window(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("arcade-game") {
        let _ = win.hide();
    }
    Ok(())
}

/// Opens (or reveals & focuses) the compact always-on-top `compare-window` so comparing two
/// items NEVER resizes or jars the main HUD window.
#[tauri::command]
fn open_compare_window(
    app: tauri::AppHandle,
    width: Option<f64>,
    height: Option<f64>,
) -> Result<(), String> {
    let target_w = width.unwrap_or(380.0).clamp(320.0, 760.0);
    let target_h = height.unwrap_or(580.0).clamp(400.0, 960.0);
    let (win_x, win_y) = app
        .get_webview_window("main")
        .and_then(|main| {
            let scale = main.scale_factor().unwrap_or(1.0).max(0.5);
            let pos = main.outer_position().ok()?;
            let size = main.outer_size().ok()?;
            Some((((pos.x + size.width as i32) as f64) / scale + 12.0, (pos.y as f64) / scale + 36.0))
        })
        .unwrap_or((900.0, 48.0));

    if let Some(win) = app.get_webview_window("compare-window") {
        let was_visible = win.is_visible().unwrap_or(false);
        let _ = win.set_size(tauri::LogicalSize::new(target_w, target_h));
        if !was_visible {
            let _ = win.set_position(tauri::LogicalPosition::new(win_x, win_y));
        }
        let _ = win.unminimize();
        apply_native_rounded_corners(&win, true);
        let _ = apply_native_window_opacity(&win, 0.96);
        win.show()
            .map_err(|e| format!("Failed to show compare window: {e}"))?;
        let _ = win.set_always_on_top(true);
        let _ = win.set_focus();
        return Ok(());
    }

    let win = WebviewWindowBuilder::new(
        &app,
        "compare-window",
        WebviewUrl::App("index.html".into()),
    )
    .title("LootWatch — Compare Items")
    .inner_size(target_w, target_h)
    .min_inner_size(320.0, 400.0)
    .position(win_x, win_y)
    .resizable(true)
    .transparent(false)
    .background_color(Color(13, 15, 20, 255))
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(false)
    .shadow(false)
    .focused(true)
    .build()
    .map_err(|e| format!("Failed to create compare window: {e}"))?;

    apply_native_rounded_corners(&win, true);
    let _ = apply_native_window_opacity(&win, 0.96);
    let _ = win.show();
    let _ = win.set_always_on_top(true);
    let _ = win.set_focus();
    Ok(())
}

/// Closes/hides the standalone `compare-window` cleanly.
#[tauri::command]
fn close_compare_window(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("compare-window") {
        let _ = win.hide();
    }
    Ok(())
}

/// Opens (or focuses) the enlarged `loot-calibrator` desktop window for drag-and-drop
/// targeted loot spot calibration (Developer Mode only).
#[tauri::command]
async fn open_loot_calibrator_window(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("loot-calibrator") {
        let _ = win.unminimize();
        let _ = win.set_size(tauri::LogicalSize::new(1240.0, 780.0));
        let _ = win.center();
        win.show()
            .map_err(|e| format!("Failed to show calibrator window: {e}"))?;
        let _ = win.set_always_on_top(true);
        let _ = win.set_focus();
        return Ok(());
    }

    let win = WebviewWindowBuilder::new(
        &app,
        "loot-calibrator",
        WebviewUrl::App("index.html?window=loot-calibrator".into()),
    )
    .title("LootWatch — Drag Targeted Loot Spots")
    .inner_size(1240.0, 780.0)
    .min_inner_size(820.0, 520.0)
    .center()
    .resizable(true)
    .transparent(false)
    .background_color(Color(5, 6, 8, 255))
    .decorations(true)
    .always_on_top(true)
    .skip_taskbar(false)
    .focused(true)
    .build()
    .map_err(|e| format!("Failed to create calibrator window: {e}"))?;

    let _ = win.show();
    let _ = win.set_always_on_top(true);
    let _ = win.set_focus();
    Ok(())
}

/// Closes the standalone `loot-calibrator` window cleanly.
#[tauri::command]
async fn close_loot_calibrator_window(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("loot-calibrator") {
        let _ = win.hide();
    }
    Ok(())
}

/// Spawns a sleek 340x64 borderless, always-on-top, click-through ReShade-style top-left
/// notification banner (`label: "reshade-banner"`) at primary monitor (x: 16, y: 16) once
/// The Division 2's main game window reaches the interactive menu phase.
/// Keeps it visible for 6 seconds, plays the smooth exit animation, and destroys the window
/// completely so 0 MB RAM remains afterward.
fn spawn_reshade_banner(app: &tauri::AppHandle) -> Result<(), String> {
    let generation = app
        .state::<OverlayState>()
        .reshade_banner_generation
        .fetch_add(1, Ordering::SeqCst)
        + 1;

    let (origin_x, origin_y, screen_w) = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| {
            let scale = monitor.scale_factor().max(1.0);
            (
                (monitor.position().x as f64) / scale,
                (monitor.position().y as f64) / scale,
                (monitor.size().width as f64) / scale,
            )
        })
        .unwrap_or((0.0, 0.0, 1920.0));

    // When the main overlay is hidden (normal gameplay), dock top-left.
    // When the main overlay is open, shift cleanly beside its right edge so it never overlaps.
    let (toast_x, toast_y) = app
        .get_webview_window("main")
        .filter(|main| main.is_visible().unwrap_or(false) && !main.is_minimized().unwrap_or(false))
        .and_then(|main| {
            let scale = main.scale_factor().unwrap_or(1.0).max(0.5);
            let pos = main.outer_position().ok()?;
            let size = main.outer_size().ok()?;
            let right_edge = ((pos.x + size.width as i32) as f64) / scale + 16.0;
            let top_edge = (pos.y as f64) / scale + 16.0;
            if right_edge + 420.0 <= origin_x + screen_w {
                Some((right_edge, top_edge))
            } else {
                Some((origin_x + screen_w - 420.0 - 16.0, origin_y + 16.0))
            }
        })
        .unwrap_or((origin_x + 16.0, origin_y + 16.0));

    let app_version = app.package_info().version.to_string();
    let hotkey_label = app
        .state::<OverlayState>()
        .toggle_hotkey_label
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| "F9".to_string());
    let encoded_hotkey: String = hotkey_label
        .bytes()
        .map(|b| match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' => (b as char).to_string(),
            _ => format!("%{b:02X}"),
        })
        .collect();
    let banner_url = format!(
        "index.html?window=reshade-banner&version={app_version}&hotkey={encoded_hotkey}"
    );

    if let Some(existing) = app.get_webview_window("reshade-banner") {
        let _ = existing.set_position(Position::Logical(LogicalPosition::new(toast_x, toast_y)));
        let _ = existing.set_size(Size::Logical(LogicalSize::new(420.0, 78.0)));
        let _ = existing.set_ignore_cursor_events(true);
        let _ = existing.set_always_on_top(true);
        let _ = apply_native_window_opacity(&existing, 0.97);
        let _ = existing.emit("reshade-banner-show", true);
        let _ = existing.show();
    } else {
        let toast = WebviewWindowBuilder::new(
            app,
            "reshade-banner",
            WebviewUrl::App(banner_url.into()),
        )
        .title("LootWatch Active")
        .inner_size(420.0, 78.0)
        .position(toast_x, toast_y)
        .resizable(false)
        .transparent(false)
        .background_color(Color(11, 13, 18, 255))
        .decorations(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .shadow(false)
        .focused(false)
        .visible(false)
        .build()
        .map_err(|e| format!("Failed to create reshade-banner window: {e}"))?;

        let _ = toast.set_ignore_cursor_events(true);
        let _ = apply_native_window_opacity(&toast, 0.97);
        let delayed = toast.clone();
        tauri::async_runtime::spawn(async move {
            // Brief settle so WebView2 paints the first frame before showing (eliminates black flash)
            tokio::time::sleep(Duration::from_millis(280)).await;
            let _ = delayed.show();
            let _ = delayed.set_always_on_top(true);
        });
    }

    let app_handle = app.clone();
    tauri::async_runtime::spawn(async move {
        // Keep visible for 6 seconds, then trigger smooth slide/fade-out and destroy window (0 MB RAM)
        tokio::time::sleep(Duration::from_millis(6000)).await;
        if app_handle
            .state::<OverlayState>()
            .reshade_banner_generation
            .load(Ordering::SeqCst)
            != generation
        {
            return;
        }
        let exit_handle = app_handle.clone();
        let _ = app_handle.run_on_main_thread(move || {
            if let Some(toast_win) = exit_handle.get_webview_window("reshade-banner") {
                let _ = toast_win.emit("reshade-banner-exit", true);
            }
        });

        tokio::time::sleep(Duration::from_millis(260)).await;
        if app_handle
            .state::<OverlayState>()
            .reshade_banner_generation
            .load(Ordering::SeqCst)
            != generation
        {
            return;
        }
        let destroy_handle = app_handle.clone();
        let _ = app_handle.run_on_main_thread(move || {
            if let Some(toast_win) = destroy_handle.get_webview_window("reshade-banner") {
                let _ = toast_win.hide();
            }
        });
    });

    Ok(())
}

#[tauri::command]
async fn show_reshade_banner(app: tauri::AppHandle) -> Result<(), String> {
    spawn_reshade_banner(&app)
}

/// Shows the pre-declared `squad-linkup-toast` native window at bottom-right (outside the
/// overlay, works even when the overlay is hidden) and auto-hides it after 5 seconds.
#[tauri::command]
async fn show_squad_linkup_toast(app: tauri::AppHandle) -> Result<(), String> {
    let (toast_x, toast_y) = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| {
            let scale = monitor.scale_factor().max(1.0);
            let origin_x = (monitor.position().x as f64) / scale;
            let origin_y = (monitor.position().y as f64) / scale;
            let screen_h = (monitor.size().height as f64) / scale;
            (
                origin_x + 16.0,
                (origin_y + screen_h - 452.0 - 52.0).max(origin_y + 16.0),
            )
        })
        .unwrap_or((16.0, 260.0));

    if let Some(toast) = app.get_webview_window("squad-linkup-toast") {
        let _ = toast.set_position(Position::Logical(LogicalPosition::new(toast_x, toast_y)));
        let _ = toast.set_size(Size::Logical(LogicalSize::new(356.0, 452.0)));
        let _ = toast.set_ignore_cursor_events(true);
        let _ = toast.set_always_on_top(true);
        let _ = toast.emit("squad-linkup-toast-show", true);
        let _ = toast.show();
    }
    Ok(())
}

#[tauri::command]
async fn hide_squad_linkup_toast(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(toast) = app.get_webview_window("squad-linkup-toast") {
        let _ = toast.hide();
    }
    Ok(())
}

/// Shows the pre-declared `after-action-report` native window sliding up from bottom-center.
#[tauri::command]
async fn show_after_action_report(app: tauri::AppHandle) -> Result<(), String> {
    let (win_x, win_y) = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| {
            let scale = monitor.scale_factor().max(1.0);
            let origin_x = (monitor.position().x as f64) / scale;
            let origin_y = (monitor.position().y as f64) / scale;
            let screen_w = (monitor.size().width as f64) / scale;
            let screen_h = (monitor.size().height as f64) / scale;
            (
                origin_x + (screen_w - 460.0) / 2.0,
                (origin_y + screen_h - 280.0 - 44.0).max(origin_y + 16.0),
            )
        })
        .unwrap_or((730.0, 740.0));

    if let Some(win) = app.get_webview_window("after-action-report") {
        let _ = win.set_position(Position::Logical(LogicalPosition::new(win_x, win_y)));
        let _ = win.set_size(Size::Logical(LogicalSize::new(460.0, 280.0)));
        let _ = win.set_ignore_cursor_events(false);
        let _ = win.set_always_on_top(true);
        let _ = win.emit("after-action-report-show", true);
        let _ = win.show();
    }
    Ok(())
}

#[tauri::command]
async fn hide_after_action_report(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("after-action-report") {
        let _ = win.hide();
    }
    Ok(())
}

/// Computes the exact flush physical (x, y) position for the main overlay window
/// using the active monitor's real `work_area()` (`0px` edge gap, auto-clears Windows taskbar).
fn compute_anchor_pos_physical(
    app: &tauri::AppHandle,
    main: &tauri::WebviewWindow,
    anchor: &str,
) -> Option<(i32, i32)> {
    let monitor = main
        .current_monitor()
        .ok()
        .flatten()
        .or_else(|| app.primary_monitor().ok().flatten())?;
    let work = monitor.work_area();
    let ox = work.position.x;
    let oy = work.position.y;
    let sw = work.size.width as i32;
    let win_size = main.outer_size().ok()?;
    let ww = win_size.width as i32;

    let (tx, ty) = match anchor {
        "top-right" => (ox + sw - ww, oy),
        _ => (ox, oy), // top-left (exact flush left edge)
    };
    Some((tx.max(ox), ty.max(oy)))
}

/// Ensures the ultra-lightweight pure-Rust `lootwatch-watcher.exe` is running when exiting
/// so the very next launch of The Division 2 automatically reopens LootWatch.
#[cfg(target_os = "windows")]
fn ensure_watcher_running() {
    let mut sys = System::new();
    sys.refresh_processes_specifics(
        ProcessesToUpdate::All,
        true,
        ProcessRefreshKind::nothing(),
    );
    let already_running = sys.processes().values().any(|p| {
        let name = p.name().to_string_lossy().to_lowercase();
        name == "lootwatch-watcher.exe" || name == "lootwatch-watcher"
    });
    if already_running {
        return;
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let watcher = dir.join("lootwatch-watcher.exe");
            if watcher.exists() {
                let _ = std::process::Command::new(watcher).spawn();
            }
        }
    }
}

#[cfg(not(target_os = "windows"))]
fn ensure_watcher_running() {}

/// Snaps the main overlay flush to Left Dock, Right Dock, or Bottom Taskbar
/// using a single atomic physical-pixel computation from `monitor.work_area()`
/// (zero stale `outer_size()`, zero off-screen clipping).
#[tauri::command]
fn get_watcher_status() -> bool {
    #[cfg(target_os = "windows")]
    {
        let mut sys = System::new();
        sys.refresh_processes_specifics(
            ProcessesToUpdate::All,
            true,
            ProcessRefreshKind::nothing(),
        );
        sys.processes().values().any(|p| {
            let name = p.name().to_string_lossy().to_lowercase();
            name == "lootwatch-watcher.exe" || name == "lootwatch-watcher"
        })
    }
    #[cfg(not(target_os = "windows"))]
    {
        false
    }
}

#[tauri::command]
fn restart_watcher() -> bool {
    ensure_watcher_running();
    get_watcher_status()
}

/// Opens a genuine native Windows folder picker dialog (pure Rust `rfd`, zero PowerShell / zero hidden shells).
#[tauri::command]
async fn browse_install_folder(initial_path: Option<String>) -> Result<Option<String>, String> {
    let picked = tokio::task::spawn_blocking(move || {
        let mut dialog = rfd::FileDialog::new().set_title("Choose where to install LootWatch");
        if let Some(dir) = initial_path {
            let trimmed = dir.trim();
            if !trimmed.is_empty() && std::path::Path::new(trimmed).exists() {
                dialog = dialog.set_directory(trimmed);
            }
        }
        dialog.pick_folder()
    })
    .await
    .map_err(|e| format!("Folder dialog failed: {e}"))?;

    Ok(picked.map(|p| p.to_string_lossy().to_string()))
}

/// Silently installs or moves LootWatch into `target_dir` using the signed NSIS setup
/// (never showing any old Windows NSIS UI) and starts `lootwatch-watcher.exe`.
#[tauri::command]
async fn install_lootwatch_to_dir(target_dir: String) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        let clean = target_dir.trim().trim_end_matches(['\\', '/']).to_string();
        if clean.is_empty() {
            return Err("Install folder cannot be empty.".to_string());
        }
        // Ensure target directory exists / is writable before reporting success
        std::fs::create_dir_all(&clean)
            .map_err(|e| format!("Could not access install folder '{clean}': {e}"))?;

        // Persist the chosen install dir so the overlay & future silent updates remember it
        if let Ok(appdata) = std::env::var("LOCALAPPDATA") {
            let meta_dir = std::path::PathBuf::from(appdata).join("LootWatch");
            let _ = std::fs::create_dir_all(&meta_dir);
            let _ = std::fs::write(meta_dir.join("install-dir.txt"), &clean);
        }

        // If a companion signed setup exe is present alongside the custom installer, run it silently (/S /D=...)
        if let Ok(exe) = std::env::current_exe() {
            if let Some(dir) = exe.parent() {
                let bundled_setup = dir.join("LootWatch-Setup.exe");
                if bundled_setup.exists() {
                    let dir_arg = format!("/D={clean}");
                    let status = tokio::task::spawn_blocking(move || {
                        std::process::Command::new(bundled_setup)
                            .arg("/S")
                            .arg(dir_arg)
                            .status()
                    })
                    .await
                    .map_err(|e| format!("Silent install task failed: {e}"))?
                    .map_err(|e| format!("Could not start silent installer: {e}"))?;
                    if !status.success() {
                        return Err(format!("Silent installer exited with code {status}."));
                    }
                }
            }
        }
        Ok(clean)
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(target_dir)
    }
}

#[tauri::command]
async fn snap_overlay_to_anchor(
    app: tauri::AppHandle,
    anchor: String,
    width_override: Option<f64>,
) -> Result<(), String> {
    let normalized = match anchor.as_str() {
        "top-right" | "bottom-right" => "top-right".to_string(),
        _ => "top-left".to_string(),
    };
    if let Ok(mut guard) = app.state::<OverlayState>().overlay_anchor.lock() {
        *guard = normalized.clone();
    }
    let app_handle = app.clone();
    app.run_on_main_thread(move || {
        let Some(main) = app_handle.get_webview_window("main") else {
            return;
        };
        let Some(monitor) = main
            .current_monitor()
            .ok()
            .flatten()
            .or_else(|| app_handle.primary_monitor().ok().flatten())
        else {
            return;
        };
        let state = app_handle.state::<OverlayState>();
        let scale = monitor.scale_factor().max(1.0);
        let work = monitor.work_area();
        let ox = work.position.x;
        let oy = work.position.y;
        let sw = work.size.width as i32;
        let sh = work.size.height as i32;

        let dock_w_log = if let Some(ov) = width_override {
            let clamped = ov.clamp(580.0, 820.0).round();
            if let Ok(mut bg) = state.base_overlay_width.lock() {
                *bg = Some(clamped);
            }
            clamped
        } else {
            state
                .base_overlay_width
                .lock()
                .ok()
                .and_then(|g| *g)
                .unwrap_or(670.0)
                .clamp(580.0, 820.0)
        };
        let target_w_px = ((dock_w_log * scale).round() as i32).min(sw);
        let target_h_px = sh;
        let tx = if normalized == "top-right" {
            ox + sw - target_w_px
        } else {
            ox
        };
        let ty = oy;
        let _ = main.set_min_size(Some(Size::Logical(LogicalSize::new(580.0, 560.0))));

        state.restoring_bounds.store(true, Ordering::SeqCst);
        let _ = main.set_size(Size::Physical(tauri::PhysicalSize::new(
            target_w_px.max(320) as u32,
            target_h_px.max(300) as u32,
        )));
        let _ = main.set_position(Position::Physical(tauri::PhysicalPosition::new(tx, ty)));
        apply_anchored_curved_region(&main, &normalized, 16);
        let _ = main.show();
        state.restoring_bounds.store(false, Ordering::SeqCst);
        capture_and_save_main_bounds(&app_handle, &main);
    })
    .map_err(|e| format!("Failed to move overlay: {e}"))?;
    Ok(())
}

#[cfg(target_os = "windows")]
fn base64_encode(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(((input.len() + 2) / 3) * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 0x3F) as usize] as char);
        out.push(TABLE[((n >> 12) & 0x3F) as usize] as char);
        if chunk.len() > 1 {
            out.push(TABLE[((n >> 6) & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(TABLE[(n & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

/// Silently captures The Division 2's window (or primary monitor fallback) via Win32 GDI BitBlt,
/// temporarily hiding the LootWatch overlay for a clean unobstructed screenshot.
/// Zero monitor picker dialog, zero game memory access (100% EAC-safe), zero Defender triggers.
#[tauri::command]
async fn capture_game_screenshot(app: tauri::AppHandle) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::{HWND, RECT};
        use windows::Win32::Graphics::Gdi::{
            BitBlt, CreateCompatibleBitmap, CreateCompatibleDC, DeleteDC, DeleteObject, GetDC,
            GetDIBits, ReleaseDC, SelectObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB,
            DIB_RGB_COLORS, SRCCOPY,
        };
        use windows::Win32::UI::WindowsAndMessaging::{
            GetSystemMetrics, GetWindowRect, SM_CXSCREEN, SM_CYSCREEN,
        };

        let main_win = app.get_webview_window("main");
        let was_visible = main_win
            .as_ref()
            .and_then(|w| w.is_visible().ok())
            .unwrap_or(false);

        if let Some(ref w) = main_win {
            if was_visible {
                let _ = w.hide();
            }
        }

        // Let DWM flush one frame so LootWatch does not appear inside the screenshot
        tokio::time::sleep(Duration::from_millis(180)).await;

        let capture_result = tokio::task::spawn_blocking(move || -> Result<String, String> {
            unsafe {
                // Capture primary monitor (exact match for Borderless Windowed Division 2)
                // or the game window rect if found via FindWindowW.
                let mut x = 0i32;
                let mut y = 0i32;
                let mut width = GetSystemMetrics(SM_CXSCREEN);
                let mut height = GetSystemMetrics(SM_CYSCREEN);

                let game_hwnd: HWND = windows::Win32::UI::WindowsAndMessaging::FindWindowW(
                    None,
                    windows::core::w!("Tom Clancy's The Division 2"),
                )
                .unwrap_or_default();
                if game_hwnd.0 as isize != 0 {
                    let mut rect = RECT::default();
                    if GetWindowRect(game_hwnd, &mut rect).is_ok() {
                        let rw = rect.right - rect.left;
                        let rh = rect.bottom - rect.top;
                        if rw >= 320 && rh >= 240 {
                            x = rect.left;
                            y = rect.top;
                            width = rw;
                            height = rh;
                        }
                    }
                }

                if width <= 0 || height <= 0 {
                    return Err("Invalid screen dimensions for capture.".to_string());
                }

                let screen_dc = GetDC(HWND::default());
                if screen_dc.0.is_null() {
                    return Err("Failed to acquire screen device context.".to_string());
                }
                let mem_dc = CreateCompatibleDC(screen_dc);
                let bitmap = CreateCompatibleBitmap(screen_dc, width, height);
                let old_obj = SelectObject(mem_dc, bitmap);

                let blt_ok = BitBlt(mem_dc, 0, 0, width, height, screen_dc, x, y, SRCCOPY);

                let mut bmi = BITMAPINFO {
                    bmiHeader: BITMAPINFOHEADER {
                        biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                        biWidth: width,
                        biHeight: height, // bottom-up 24-bit BGR BMP
                        biPlanes: 1,
                        biBitCount: 24,
                        biCompression: BI_RGB.0,
                        ..Default::default()
                    },
                    ..Default::default()
                };

                let row_stride = (((width * 3) + 3) & !3) as usize;
                let pixel_bytes_len = row_stride * (height as usize);
                let mut pixels = vec![0u8; pixel_bytes_len];

                let lines = GetDIBits(
                    mem_dc,
                    bitmap,
                    0,
                    height as u32,
                    Some(pixels.as_mut_ptr() as *mut _),
                    &mut bmi,
                    DIB_RGB_COLORS,
                );

                SelectObject(mem_dc, old_obj);
                let _ = DeleteObject(bitmap);
                let _ = DeleteDC(mem_dc);
                let _ = ReleaseDC(HWND::default(), screen_dc);

                if blt_ok.is_err() || lines == 0 {
                    return Err("Failed to capture game window pixels.".to_string());
                }

                // Pack minimal 24-bit BMP header (54 bytes) + DIB pixels
                let file_size = (54 + pixel_bytes_len) as u32;
                let mut bmp = Vec::with_capacity(file_size as usize);
                bmp.extend_from_slice(b"BM");
                bmp.extend_from_slice(&file_size.to_le_bytes());
                bmp.extend_from_slice(&0u32.to_le_bytes()); // reserved
                bmp.extend_from_slice(&54u32.to_le_bytes()); // pixel data offset
                bmp.extend_from_slice(&40u32.to_le_bytes()); // DIB header size
                bmp.extend_from_slice(&width.to_le_bytes());
                bmp.extend_from_slice(&height.to_le_bytes());
                bmp.extend_from_slice(&1u16.to_le_bytes()); // planes
                bmp.extend_from_slice(&24u16.to_le_bytes()); // bpp
                bmp.extend_from_slice(&0u32.to_le_bytes()); // compression (BI_RGB)
                bmp.extend_from_slice(&(pixel_bytes_len as u32).to_le_bytes());
                bmp.extend_from_slice(&0i32.to_le_bytes());
                bmp.extend_from_slice(&0i32.to_le_bytes());
                bmp.extend_from_slice(&0u32.to_le_bytes());
                bmp.extend_from_slice(&0u32.to_le_bytes());
                bmp.extend_from_slice(&pixels);

                Ok(format!("data:image/bmp;base64,{}", base64_encode(&bmp)))
            }
        })
        .await
        .map_err(|e| format!("Capture task failed: {e}"))?;

        if let Some(ref w) = main_win {
            if was_visible {
                let _ = w.show();
                let _ = w.set_always_on_top(true);
                let _ = w.set_focus();
            }
        }

        capture_result
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = app;
        Err("Screen capture is only supported on Windows.".to_string())
    }
}

#[derive(serde::Serialize)]
struct LocalOcrPresenceResult {
    top_bar: String,
    center_bottom: String,
    all_text: String,
    frame_hash: u64,
    idle_ms: u64,
}

#[cfg(target_os = "windows")]
fn get_windows_idle_ms() -> u64 {
    use windows::Win32::System::SystemInformation::GetTickCount;
    use windows::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    unsafe {
        let mut lii = LASTINPUTINFO {
            cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32,
            dwTime: 0,
        };
        if GetLastInputInfo(&mut lii).as_bool() {
            let now = GetTickCount();
            now.wrapping_sub(lii.dwTime) as u64
        } else {
            0
        }
    }
}

/// Crops a BGRA32 top-down image buffer into a tight HUD sub-region and runs Windows OCR on it.
#[cfg(target_os = "windows")]
fn ocr_bgra_region(
    engine: &windows::Media::Ocr::OcrEngine,
    src: &[u8],
    src_w: i32,
    src_h: i32,
    rx: i32,
    ry: i32,
    rw: i32,
    rh: i32,
) -> String {
    use windows::Graphics::Imaging::{BitmapPixelFormat, SoftwareBitmap};
    use windows::Storage::Streams::{DataWriter, InMemoryRandomAccessStream};

    let x0 = rx.clamp(0, src_w.saturating_sub(1));
    let y0 = ry.clamp(0, src_h.saturating_sub(1));
    let w = rw.clamp(1, src_w - x0);
    let h = rh.clamp(1, src_h - y0);
    if w < 16 || h < 16 {
        return String::new();
    }

    let mut region = vec![0u8; (w as usize) * (h as usize) * 4];
    let src_stride = (src_w as usize) * 4;
    let dst_stride = (w as usize) * 4;
    for row in 0..(h as usize) {
        let s_off = ((y0 as usize) + row) * src_stride + (x0 as usize) * 4;
        let d_off = row * dst_stride;
        region[d_off..d_off + dst_stride].copy_from_slice(&src[s_off..s_off + dst_stride]);
    }

    let stream = match InMemoryRandomAccessStream::new() {
        Ok(s) => s,
        Err(_) => return String::new(),
    };
    let writer = match DataWriter::CreateDataWriter(&stream) {
        Ok(w) => w,
        Err(_) => return String::new(),
    };
    if writer.WriteBytes(&region).is_err() {
        return String::new();
    }
    let buffer = match writer.DetachBuffer() {
        Ok(b) => b,
        Err(_) => return String::new(),
    };
    let soft_bmp = match SoftwareBitmap::CreateCopyFromBuffer(&buffer, BitmapPixelFormat::Bgra8, w, h) {
        Ok(b) => b,
        Err(_) => return String::new(),
    };
    let res = match engine.RecognizeAsync(&soft_bmp).and_then(|op| op.get()) {
        Ok(r) => r,
        Err(_) => return String::new(),
    };
    res.Text().map(|s| s.to_string_lossy()).unwrap_or_default()
}

/// 100% local, offline, zero-cost Windows OCR capture of ONLY The Division 2's key HUD zones
/// (`top_bar`, `top_left`, `center_bottom`) — ignoring chat, item tooltips, and random map labels.
#[tauri::command]
async fn scan_local_presence_ocr(app: tauri::AppHandle) -> Result<LocalOcrPresenceResult, String> {
    #[cfg(target_os = "windows")]
    {
        // Skip OCR while alt-tabbed (saves CPU/RAM when watching videos or browsing)
        if !is_foreground_window_division2(&app) {
            return Err("Division 2 is not the foreground window.".to_string());
        }
        tokio::task::spawn_blocking(|| -> Result<LocalOcrPresenceResult, String> {
            use windows::Media::Ocr::OcrEngine;
            use windows::Win32::Foundation::{HWND, RECT};
            use windows::Win32::Graphics::Gdi::{
                BitBlt, CreateCompatibleBitmap, CreateCompatibleDC, DeleteDC, DeleteObject, GetDC,
                GetDIBits, ReleaseDC, SelectObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB,
                DIB_RGB_COLORS, SRCCOPY,
            };
            use windows::Win32::UI::WindowsAndMessaging::{
                FindWindowW, GetWindowRect, IsIconic, IsWindowVisible,
            };

            let (pixels, width, height, frame_hash) = unsafe {
                let game_hwnd: HWND = FindWindowW(
                    None,
                    windows::core::w!("Tom Clancy's The Division 2"),
                )
                .unwrap_or_default();
                if game_hwnd.0 as isize == 0
                    || !IsWindowVisible(game_hwnd).as_bool()
                    || IsIconic(game_hwnd).as_bool()
                {
                    return Err("Division 2 window is not visible.".to_string());
                }

                let mut rect = RECT::default();
                if GetWindowRect(game_hwnd, &mut rect).is_err() {
                    return Err("Failed to read Division 2 window bounds.".to_string());
                }
                let width = rect.right - rect.left;
                let height = rect.bottom - rect.top;
                if width < 320 || height < 240 {
                    return Err("Division 2 window too small for OCR.".to_string());
                }

                let screen_dc = GetDC(HWND::default());
                if screen_dc.0.is_null() {
                    return Err("Failed to acquire screen device context.".to_string());
                }
                let mem_dc = CreateCompatibleDC(screen_dc);
                let bitmap = CreateCompatibleBitmap(screen_dc, width, height);
                let old_obj = SelectObject(mem_dc, bitmap);

                let blt_ok = BitBlt(mem_dc, 0, 0, width, height, screen_dc, rect.left, rect.top, SRCCOPY);

                // Top-down 32-bit BGRA for direct SoftwareBitmap ingestion
                let mut bmi = BITMAPINFO {
                    bmiHeader: BITMAPINFOHEADER {
                        biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                        biWidth: width,
                        biHeight: -height,
                        biPlanes: 1,
                        biBitCount: 32,
                        biCompression: BI_RGB.0,
                        ..Default::default()
                    },
                    ..Default::default()
                };

                let pixel_bytes_len = (width as usize) * (height as usize) * 4;
                let mut pixels = vec![0u8; pixel_bytes_len];
                let lines = GetDIBits(
                    mem_dc,
                    bitmap,
                    0,
                    height as u32,
                    Some(pixels.as_mut_ptr() as *mut _),
                    &mut bmi,
                    DIB_RGB_COLORS,
                );

                SelectObject(mem_dc, old_obj);
                let _ = DeleteObject(bitmap);
                let _ = DeleteDC(mem_dc);
                let _ = ReleaseDC(HWND::default(), screen_dc);

                if blt_ok.is_err() || lines == 0 {
                    return Err("Failed to capture Division 2 pixels.".to_string());
                }

                // Compute cheap 8x8 FNV-1a luminance signature for local AFK detection
                let mut hash: u64 = 14695981039346656037;
                for gy in 0..8usize {
                    let sy = (gy * (height as usize)) / 8 + (height as usize) / 16;
                    for gx in 0..8usize {
                        let sx = (gx * (width as usize)) / 8 + (width as usize) / 16;
                        let idx = (sy * (width as usize) + sx) * 4;
                        let b = pixels[idx] as u32;
                        let g = pixels[idx + 1] as u32;
                        let r = pixels[idx + 2] as u32;
                        let lum = ((r * 30 + g * 59 + b * 11) / 100) >> 4;
                        hash ^= lum as u64;
                        hash = hash.wrapping_mul(1099511628211);
                    }
                }

                (pixels, width, height, hash)
            };

            let engine = OcrEngine::TryCreateFromUserProfileLanguages()
                .map_err(|e| format!("Windows OCR unavailable: {e}"))?;

            // Menus & main-menu prompts are fixed positions in Division 2 (cannot be moved).
            // For active gameplay modes, scan the full frame so custom HUD layouts work for everyone.
            let top_bar = ocr_bgra_region(
                &engine,
                &pixels,
                width,
                height,
                (width as f32 * 0.15) as i32,
                0,
                (width as f32 * 0.70) as i32,
                (height as f32 * 0.14) as i32,
            );
            let center_bottom = ocr_bgra_region(
                &engine,
                &pixels,
                width,
                height,
                (width as f32 * 0.20) as i32,
                (height as f32 * 0.55) as i32,
                (width as f32 * 0.60) as i32,
                (height as f32 * 0.37) as i32,
            );
            let all_text = ocr_bgra_region(
                &engine,
                &pixels,
                width,
                height,
                0,
                0,
                width,
                height,
            );

            Ok(LocalOcrPresenceResult {
                top_bar,
                center_bottom,
                all_text,
                frame_hash,
                idle_ms: get_windows_idle_ms(),
            })
        })
        .await
        .map_err(|e| format!("OCR task failed: {e}"))?
    }
    #[cfg(not(target_os = "windows"))]
    {
        Err("Local Windows OCR is only supported on Windows.".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let args: Vec<String> = std::env::args().collect();

    if args.iter().any(|a| a == "--register-game-trigger") {
        if let Err(err) = register_game_launch_trigger() {
            eprintln!("LootWatchGameWatcher registration warning: {err}");
        }
        return;
    }
    if args.iter().any(|a| a == "--unregister-game-trigger") {
        #[cfg(target_os = "windows")]
        let _ = unregister_game_launch_trigger_internal(false);
        #[cfg(not(target_os = "windows"))]
        let _ = unregister_game_launch_trigger();
        return;
    }

    let wait_for_game_mode = args.iter().any(|a| a == "--wait-for-game");

    // Keep WebView2 compositing enabled (removing --disable-gpu-compositing fixes the grey/blank
    // translucent frame bug with CSS zoom + overflow clipping and speeds up startup dramatically)
    // while disabling vsync pacing & native occlusion throttling so the overlay never stalls.
    if std::env::var_os("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS").is_none() {
        std::env::set_var(
            "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
            "--disable-gpu-vsync --disable-features=CalculateNativeWinOcclusion",
        );
    }

    let initial_state = OverlayState::default();
    initial_state
        .wait_for_game_mode
        .store(wait_for_game_mode, Ordering::SeqCst);
    if wait_for_game_mode {
        initial_state.overlay_visible.store(false, Ordering::SeqCst);
    }

    let mut builder = tauri::Builder::default();

    // Register single-instance FIRST so Windows deep-link callbacks (lootwatch://auth-callback?code=...)
    // route directly into the already-running Tauri window holding the PKCE code_verifier
    // instead of spawning a second process. Ignore focus-popping if triggered via --wait-for-game.
    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            if argv.iter().any(|a| a == "--wait-for-game") {
                return;
            }
            if let Some(window) = app.get_webview_window("main") {
                show_main_window_with_focus(app, &window);
            }
        }));
    }

    builder = builder
        .manage(initial_state)
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_process::init());

    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_updater::Builder::new().build());

        // Pass --wait-for-game so "Start with Windows" waits silently in the system tray
        // and pops the overlay open automatically the moment TheDivision2.exe launches
        // (zero VBS/WMI scripts, zero Defender false positives during updates).
        builder = builder.plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--wait-for-game"]),
        ));

        let toggle_click_through_shortcut = Shortcut::new(Some(Modifiers::ALT), Code::KeyK);

        builder = builder.plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }

                    if shortcut == &toggle_click_through_shortcut {
                        toggle_main_window_click_through(app);
                        return;
                    }

                    let active_toggle = {
                        let state = app.state::<OverlayState>();
                        state
                            .toggle_shortcut
                            .lock()
                            .map(|guard| *guard)
                            .unwrap_or_else(|_| Shortcut::new(None, Code::F9))
                    };

                    if shortcut == &active_toggle {
                        toggle_main_window_visibility(app);
                    }
                })
                .build(),
        );
    }

    builder
        .on_window_event(|window, event| {
            if window.label() == "main" {
                match event {
                    WindowEvent::Resized(new_size) => {
                        let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
                        let lw = (new_size.width as f64) / scale;
                        let lh = (new_size.height as f64) / scale;
                        if let Some(main_win) = window.app_handle().get_webview_window("main") {
                            if main_win.is_minimized().unwrap_or(false) || lw < 120.0 || lh < 120.0 {
                                return;
                            }
                            if main_win.is_maximized().unwrap_or(false) {
                                let _ = main_win.unmaximize();
                            }
                            let (_wx, _wy, ww, wh) = primary_work_area_logical(window.app_handle());
                            let state = window.state::<OverlayState>();
                            let ext = state
                                .active_extension_width
                                .lock()
                                .map(|g| *g)
                                .unwrap_or(0.0);
                            let max_base_w = (ww * 0.30).round().max(440.0);
                            let _max_allowed_w = max_base_w + ext.max(0.0);
                            let max_allowed_h = wh.max(560.0);
                            let locked_base_w = state
                                .saved_window_bounds
                                .lock()
                                .ok()
                                .and_then(|g| *g)
                                .map(|b| b.width)
                                .unwrap_or(DEFAULT_DRAWER_WIDTH)
                                .clamp(MIN_PERSIST_WIDTH, max_base_w);
                            let exact_target_w = if ext > 0.0 {
                                (locked_base_w + ext).min(ww)
                            } else {
                                locked_base_w
                            };
                            let active_anchor = state
                                .overlay_anchor
                                .lock()
                                .map(|g| g.clone())
                                .unwrap_or_else(|_| "top-left".to_string());
                            if active_anchor == "bottom-center" {
                                if lw >= 640.0 && lh >= 300.0 {
                                    apply_anchored_curved_region(&main_win, &active_anchor, 16);
                                }
                            } else {
                                if !state.is_animating_visibility.load(Ordering::SeqCst)
                                    && !state.restoring_bounds.load(Ordering::SeqCst)
                                    && ((lw - exact_target_w).abs() > 1.5 || lh > max_allowed_h + 2.0)
                                {
                                    // Strict vertical-only manual resize: lock width to exact_target_w always.
                                    let clamped_h = lh.min(max_allowed_h).max(MIN_PERSIST_HEIGHT);
                                    state.restoring_bounds.store(true, Ordering::SeqCst);
                                    let _ = main_win.set_size(tauri::LogicalSize::new(
                                        exact_target_w,
                                        clamped_h,
                                    ));
                                    state.restoring_bounds.store(false, Ordering::SeqCst);
                                }
                                if lw >= MIN_PERSIST_WIDTH && lh >= MIN_PERSIST_HEIGHT {
                                    apply_anchored_curved_region(&main_win, &active_anchor, 16);
                                    // NEVER overwrite saved base width while side panels are extended!
                                    if ext <= 0.0 {
                                        schedule_debounced_save_main_bounds(window.app_handle());
                                    }
                                }
                            }
                        }
                    }
                    WindowEvent::Moved(pos) => {
                        let state = window.state::<OverlayState>();
                        if !state.is_animating_visibility.load(Ordering::SeqCst)
                            && !state.restoring_bounds.load(Ordering::SeqCst)
                            && state.overlay_visible.load(Ordering::SeqCst)
                        {
                            let anchor = state
                                .overlay_anchor
                                .lock()
                                .map(|g| g.clone())
                                .unwrap_or_else(|_| "top-left".to_string());
                            if let Some(main_win) = window.app_handle().get_webview_window("main") {
                                if let Some((locked_x_px, locked_y_px)) =
                                    compute_anchor_pos_physical(window.app_handle(), &main_win, &anchor)
                                {
                                    if (pos.x - locked_x_px).abs() > 4
                                        || (pos.y - locked_y_px).abs() > 4
                                    {
                                        move_window_pos_physical(
                                            &main_win,
                                            locked_x_px,
                                            locked_y_px,
                                        );
                                    } else {
                                        schedule_debounced_save_main_bounds(window.app_handle());
                                    }
                                }
                            }
                        }
                    }
                    WindowEvent::CloseRequested { api, .. } => {
                        if let Some(main_win) = window.app_handle().get_webview_window("main") {
                            capture_and_save_main_bounds(window.app_handle(), &main_win);
                        }
                        let state = window.state::<OverlayState>();
                        if state.minimize_to_tray_on_close.load(Ordering::SeqCst) {
                            api.prevent_close();
                            state.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
                            state.overlay_visible.store(false, Ordering::SeqCst);
                            let _ = window.hide();
                            let _ = window.emit("overlay-visibility-changed", false);
                            refocus_division2_window(window.app_handle());
                        }
                    }
                    WindowEvent::Focused(true) => {
                        let state = window.state::<OverlayState>();
                        // Cancel any pending debounced blur-hide so rapid focus shifts never loop
                        state.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
                        if state.overlay_visible.load(Ordering::SeqCst)
                            && window.is_visible().unwrap_or(false)
                            && !window.is_minimized().unwrap_or(false)
                        {
                            let _ = window.emit("overlay-visibility-changed", true);
                        }
                    }
                    WindowEvent::Focused(false) => {
                        let state = window.state::<OverlayState>();
                        if state.auto_hide_on_game_focus.load(Ordering::SeqCst)
                            && !state.is_pinned.load(Ordering::SeqCst)
                            && !state.click_through.load(Ordering::SeqCst)
                            && state.overlay_visible.load(Ordering::SeqCst)
                        {
                            // Zero-delay instant hide on focus loss: skip the 250ms debounce
                            // completely. Check synchronously on the main thread that focus moved
                            // outside LootWatch (not `mini-pin-window` or any owned window) and
                            // hide immediately via `window.hide()`.
                            let app_handle = window.app_handle().clone();
                            let _ = app_handle.clone().run_on_main_thread(move || {
                                let st = app_handle.state::<OverlayState>();
                                if !st.auto_hide_on_game_focus.load(Ordering::SeqCst)
                                    || st.is_pinned.load(Ordering::SeqCst)
                                    || st.click_through.load(Ordering::SeqCst)
                                    || !st.overlay_visible.load(Ordering::SeqCst)
                                {
                                    return;
                                }
                                if let Some(mini) = app_handle.get_webview_window("mini-pin-window")
                                {
                                    if mini.is_focused().unwrap_or(false) {
                                        return;
                                    }
                                }
                                if is_any_lootwatch_window_focused(&app_handle) {
                                    return;
                                }
                                if let Some(main_win) = app_handle.get_webview_window("main") {
                                    hide_main_window_on_focus_loss(&app_handle, &main_win);
                                }
                            });
                        }
                    }
                    _ => {}
                }
            } else if window.label() == "arcade-invite-toast"
                || window.label() == "mini-pin-window"
                || window.label() == "arcade-game"
                || window.label() == "compare-window"
                || window.label() == "loot-calibrator"
                || window.label() == "reshade-banner"
                || window.label() == "squad-linkup-toast"
            {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .setup(|app| {
            // Register lootwatch:// protocol handler in Windows/Linux at runtime so
            // `tauri dev` and portable/unbundled `.exe` builds receive OAuth deep links.
            #[cfg(any(target_os = "linux", target_os = "windows"))]
            {
                if let Err(err) = app.deep_link().register_all() {
                    eprintln!("LootWatch: Could not register deep-link schemes: {err}");
                }
            }

            #[cfg(desktop)]
            {
                // 0. Always-on RivaTuner-style background service: automatically register
                //    `LootWatch --wait-for-game` in Windows Startup so it runs silently in the
                //    system tray (skipTaskbar: true) with zero toggle or VBS scripts.
                {
                    use tauri_plugin_autostart::ManagerExt;
                    let _ = app.autolaunch().enable();
                }

                // 1. Register default global hotkeys: F9 (Overlay Toggle), Alt+K (Click-Through)
                let default_toggle_shortcut = Shortcut::new(None, Code::F9);
                let toggle_click_through_shortcut = Shortcut::new(Some(Modifiers::ALT), Code::KeyK);

                if let Err(err) = app.global_shortcut().register(default_toggle_shortcut) {
                    eprintln!("LootWatch: Could not register F9 global shortcut: {err}");
                }

                if let Err(err) = app.global_shortcut().register(toggle_click_through_shortcut) {
                    eprintln!("LootWatch: Could not register Alt+K global shortcut: {err}");
                }

                // 2. Build Windows System Tray icon & menu with dynamic Show/Hide hotkey label
                let toggle_item = MenuItem::with_id(
                    app,
                    "toggle_overlay",
                    "Show / Hide LootWatch (F9)",
                    true,
                    None::<&str>,
                )?;
                let click_through_item = MenuItem::with_id(
                    app,
                    "toggle_click_through",
                    "Toggle Click-Through HUD (Alt+K)",
                    true,
                    None::<&str>,
                )?;
                let quit_item = MenuItem::with_id(
                    app,
                    "quit_app",
                    "Quit LootWatch",
                    true,
                    None::<&str>,
                )?;

                if let Ok(mut tray_guard) = app.state::<OverlayState>().tray_toggle_item.lock() {
                    *tray_guard = Some(toggle_item.clone());
                }

                let tray_menu = MenuBuilder::new(app)
                    .item(&toggle_item)
                    .item(&click_through_item)
                    .separator()
                    .item(&quit_item)
                    .build()?;

                let tray_icon = app
                    .default_window_icon()
                    .map(|icon| {
                        tauri::image::Image::new_owned(
                            icon.rgba().to_vec(),
                            icon.width(),
                            icon.height(),
                        )
                    })
                    .unwrap_or_else(build_shd_tray_icon);

                let _tray = TrayIconBuilder::with_id("lootwatch-tray")
                    .icon(tray_icon)
                    .tooltip("LootWatch — The Division 2 Overlay")
                    .menu(&tray_menu)
                    .show_menu_on_left_click(false)
                    .on_menu_event(|app_handle, event| match event.id.as_ref() {
                        "toggle_overlay" => toggle_main_window_visibility(app_handle),
                        "toggle_click_through" => toggle_main_window_click_through(app_handle),
                        "quit_app" => app_handle.exit(0),
                        _ => {}
                    })
                    .on_tray_icon_event(|tray, event| {
                        if let TrayIconEvent::Click {
                            button: MouseButton::Left,
                            button_state: MouseButtonState::Up,
                            ..
                        } = event
                        {
                            toggle_main_window_visibility(tray.app_handle());
                        }
                    })
                    .build(app)?;

                // 3. Ensure zero-Admin HKCU Run LootWatchWatcher.vbs WMI watcher is active on first run
                // (unless the user explicitly disabled Auto-Launch in Settings).
                #[cfg(target_os = "windows")]
                {
                    std::thread::spawn(|| {
                        ensure_game_launch_watcher_on_startup();
                    });
                }

                // 4. Unconditional background watcher for The Division 2 (Steam & Ubisoft Connect)
                // Runs whenever LootWatch is open (manual launch OR --wait-for-game), polling every
                // 2.5 seconds via `refresh_processes_specifics(..., true, ...)` so sysinfo always
                // prunes dead processes when TheDivision2.exe / TheDivision2_DX12.exe closes.
                // Transitions game_was_detected: false -> true on launch, and true -> false ->
                // 2-second verify -> clear Discord RPC -> app.exit(0) (or hide to tray) on exit.
                let watcher_handle = app.handle().clone();
                std::thread::spawn(move || {
                    let mut sys = System::new();
                    let mut game_was_detected = false;
                    let mut main_window_first_seen: Option<Instant> = None;
                    let mut reshade_banner_shown_for_session = false;
                    let mut last_presence_scan: Option<Instant> = None;
                    let mut game_started_at: Option<Instant> = None;

                    let scan_division2 = |sys_ref: &mut System| -> (bool, bool, Vec<u32>) {
                        sys_ref.refresh_processes_specifics(
                            ProcessesToUpdate::All,
                            true,
                            ProcessRefreshKind::nothing(),
                        );

                        let mut matched_pids: Vec<u32> = sys_ref
                            .processes()
                            .iter()
                            .filter_map(|(pid, proc_info)| {
                                let name_lower = proc_info.name().to_string_lossy().to_lowercase();
                                if is_division2_process_name(&name_lower) {
                                    Some(pid.as_u32())
                                } else {
                                    None
                                }
                            })
                            .collect();

                        let visible_game_win_pid = find_division2_visible_window_pid();
                        let has_visible_window = visible_game_win_pid.is_some();
                        if let Some(win_pid) = visible_game_win_pid {
                            if win_pid != 0 && !matched_pids.contains(&win_pid) {
                                matched_pids.push(win_pid);
                            }
                        }

                        let running = !matched_pids.is_empty() || has_visible_window;
                        (running, has_visible_window, matched_pids)
                    };

                    // Brief settle so main window & tray finish mounting before the initial scan
                    std::thread::sleep(Duration::from_millis(400));

                    loop {
                        let (is_running, has_visible_window, matched_pids) =
                            scan_division2(&mut sys);

                        let state = watcher_handle.state::<OverlayState>();
                        state.division2_running.store(is_running, Ordering::SeqCst);
                        if let Ok(mut pid_guard) = state.division2_pids.lock() {
                            *pid_guard = matched_pids;
                        }

                        if !game_was_detected && is_running {
                            game_was_detected = true;
                            main_window_first_seen = None;
                            reshade_banner_shown_for_session = false;
                            last_presence_scan = Some(Instant::now());
                            if let Ok(mut guard) = state.last_presence_emitted_label.lock() {
                                *guard = None;
                            }
                            game_started_at = Some(Instant::now());
                            state
                                .discord_session_start
                                .store(current_unix_secs(), Ordering::SeqCst);
                            apply_auto_presence_if_changed(
                                &watcher_handle,
                                game_started_at,
                                has_visible_window,
                            );
                            let _ = watcher_handle.emit("division2-process-status", true);

                            let in_wait_mode = state.wait_for_game_mode.load(Ordering::SeqCst);
                            let should_auto_open =
                                state.auto_open_on_game_start.load(Ordering::SeqCst);
                            let app_main = watcher_handle.clone();
                            let _ = watcher_handle.run_on_main_thread(move || {
                                // In --wait-for-game mode, keep main overlay hidden ready for F9;
                                // the ReShade-style banner fires once the main game window finishes loading.
                                if !in_wait_mode && should_auto_open {
                                    if let Some(window) = app_main.get_webview_window("main") {
                                        let st = app_main.state::<OverlayState>();
                                        st.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
                                        st.overlay_visible.store(true, Ordering::SeqCst);
                                        apply_saved_bounds_to_main(&app_main, &window);
                                        let _ = window.unminimize();
                                        let _ = window.show();
                                        let _ = window.set_always_on_top(true);
                                        let _ = window.emit("overlay-visibility-changed", true);
                                    }
                                }
                            });
                        }

                        // Pop the Online Banner once per session when The Division 2's window is live:
                        // immediately once real in-game activity is detected (after 4s settle),
                        // or unconditionally after 10s so it never gets stuck behind a slow scan.
                        if is_running && !reshade_banner_shown_for_session && has_visible_window {
                            let seen_at = *main_window_first_seen.get_or_insert_with(Instant::now);
                            let elapsed = seen_at.elapsed();
                            let current_act = state
                                .discord_activity_state
                                .lock()
                                .map(|g| g.clone())
                                .unwrap_or_default();
                            let act_lower = current_act.to_lowercase();
                            let is_actually_in_game = !act_lower.is_empty()
                                && !act_lower.contains("main menu")
                                && !act_lower.contains("offline")
                                && !act_lower.contains("paused")
                                && !act_lower.contains("idle")
                                && !act_lower.starts_with("afk");
                            if (is_actually_in_game && elapsed >= Duration::from_secs(4))
                                || elapsed >= Duration::from_secs(10)
                            {
                                reshade_banner_shown_for_session = true;
                                let app_banner = watcher_handle.clone();
                                let _ = watcher_handle.run_on_main_thread(move || {
                                    let _ = spawn_reshade_banner(&app_banner);
                                });
                            }
                        }

                        if game_was_detected && !is_running {
                            // Easy Anti-Cheat grace window (up to 20s, polling every 2s):
                            // Prevents closing during Division 2's splash-to-game process handoff.
                            let mut still_running = false;
                            let mut still_pids = Vec::new();
                            for _ in 0..10 {
                                std::thread::sleep(Duration::from_millis(2000));
                                let (r, _still_win, pids) = scan_division2(&mut sys);
                                if r {
                                    still_running = true;
                                    still_pids = pids;
                                    break;
                                }
                            }
                            state.division2_running.store(still_running, Ordering::SeqCst);
                            if let Ok(mut pid_guard) = state.division2_pids.lock() {
                                *pid_guard = still_pids;
                            }

                            if still_running {
                                game_was_detected = true;
                                std::thread::sleep(Duration::from_millis(2500));
                                continue;
                            }

                            game_was_detected = false;
                            main_window_first_seen = None;
                            reshade_banner_shown_for_session = false;
                            last_presence_scan = None;
                            game_started_at = None;
                            state.discord_session_start.store(0, Ordering::SeqCst);
                            if let Ok(mut guard) = state.active_game_map_override.lock() {
                                *guard = None;
                            }
                            if let Ok(mut guard) = state.last_log_detected_map.lock() {
                                *guard = None;
                            }
                            if let Ok(mut guard) = state.last_presence_emitted_label.lock() {
                                *guard = None;
                            }
                            if let Ok(mut guard) = state.discord_activity_state.lock() {
                                *guard = "Playing The Division 2".to_string();
                            }
                            if let Ok(mut guard) = state.discord_activity_detail.lock() {
                                *guard = AUTO_PRESENCE_DISCORD_STATE.to_string();
                            }
                            clear_discord_rich_presence_blocking(&watcher_handle);
                            let _ = watcher_handle.emit("division2-process-status", false);

                            let exit_action = state
                                .game_exit_action
                                .lock()
                                .map(|g| g.clone())
                                .unwrap_or_else(|_| "close".to_string());

                            if exit_action.eq_ignore_ascii_case("tray")
                                || exit_action.eq_ignore_ascii_case("hide")
                            {
                                let app_main = watcher_handle.clone();
                                let _ = watcher_handle.run_on_main_thread(move || {
                                    if let Some(window) = app_main.get_webview_window("main") {
                                        capture_and_save_main_bounds(&app_main, &window);
                                        let st = app_main.state::<OverlayState>();
                                        st.focus_blur_generation.fetch_add(1, Ordering::SeqCst);
                                        st.overlay_visible.store(false, Ordering::SeqCst);
                                        let _ = window.emit("overlay-visibility-changed", false);
                                        let _ = window.hide();
                                    }
                                });
                            } else {
                                // Wait 9.5s so the Session Recap toast finishes displaying smoothly
                                // before exiting with the game.
                                let app_exit = watcher_handle.clone();
                                std::thread::spawn(move || {
                                    std::thread::sleep(Duration::from_millis(9500));
                                    let app_exit_inner = app_exit.clone();
                                    let _ = app_exit.run_on_main_thread(move || {
                                        if let Some(window) = app_exit_inner.get_webview_window("main") {
                                            capture_and_save_main_bounds(&app_exit_inner, &window);
                                        }
                                        ensure_watcher_running();
                                        app_exit_inner.exit(0);
                                    });
                                    std::thread::sleep(Duration::from_millis(600));
                                    std::process::exit(0);
                                });
                                break;
                            }
                        } else if is_running {
                            // Every 10s while TheDivision2.exe runs, read only the last 8 KB of
                            // local Division 2 session/log files (0 screenshots, 0 GPU impact) and
                            // update Discord RPC + Supabase friend status only when Map/Activity changes.
                            let presence_due = match last_presence_scan {
                                Some(prev) => prev.elapsed() >= AUTO_PRESENCE_SCAN_INTERVAL,
                                None => true,
                            };
                            if presence_due {
                                last_presence_scan = Some(Instant::now());
                                apply_auto_presence_if_changed(
                                    &watcher_handle,
                                    game_started_at,
                                    has_visible_window,
                                );
                            }

                            // If Discord Desktop wasn't open yet, retry cleanly every 15 seconds while TheDivision2.exe runs
                            if state.discord_rpc_enabled.load(Ordering::SeqCst) {
                                let needs_connect = state
                                    .discord_rpc_client
                                    .try_lock()
                                    .map(|g| g.is_none())
                                    .unwrap_or(false);
                                if needs_connect {
                                    let due = state
                                        .discord_rpc_last_attempt
                                        .try_lock()
                                        .map(|g| match *g {
                                            Some(prev) => {
                                                prev.elapsed() >= Duration::from_secs(15)
                                            }
                                            None => true,
                                        })
                                        .unwrap_or(false);
                                    if due {
                                        sync_discord_rich_presence(&watcher_handle, false);
                                    }
                                }
                            }
                        }

                        std::thread::sleep(Duration::from_millis(2500));
                    }
                });
            }

            if let Some(persisted) = load_persisted_window_bounds(app.handle()) {
                if let Ok(mut guard) = app.state::<OverlayState>().saved_window_bounds.lock() {
                    *guard = Some(persisted);
                }
                if let Ok(mut base_guard) = app.state::<OverlayState>().base_overlay_width.lock() {
                    *base_guard = Some(persisted.width);
                }
            } else {
                let defaults = default_left_dock_bounds(app.handle());
                if let Ok(mut guard) = app.state::<OverlayState>().saved_window_bounds.lock() {
                    *guard = Some(defaults);
                }
                if let Ok(mut base_guard) = app.state::<OverlayState>().base_overlay_width.lock() {
                    *base_guard = Some(defaults.width);
                }
                persist_window_bounds(app.handle(), defaults);
            }

            if let Some(window) = app.get_webview_window("main") {
                apply_saved_bounds_to_main(app.handle(), &window);
                apply_native_rounded_corners(&window, false);
                apply_right_curved_region(&window, 16);
                let _ = window.set_always_on_top(true);
                let _ = apply_native_window_opacity(&window, 0.88);
                let in_wait_mode = app
                    .state::<OverlayState>()
                    .wait_for_game_mode
                    .load(Ordering::SeqCst);
                if in_wait_mode {
                    let _ = window.hide();
                    let _ = window.emit("overlay-visibility-changed", false);
                } else {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.emit("overlay-visibility-changed", true);
                }
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            fetch_external_url,
            capture_game_screenshot,
            scan_local_presence_ocr,
            get_install_path,
            get_saved_window_bounds,
            save_window_bounds,
            get_primary_work_area,
            snap_overlay_to_standard_drawer,
            set_overlay_extension,
            set_overlay_width,
            set_overlay_size,
            set_overlay_pinned,
            set_window_opacity,
            set_click_through,
            get_click_through,
            rebind_overlay_hotkey,
            update_watcher_settings,
            set_game_exit_behavior,
            get_division2_running,
            get_overlay_visible,
            get_game_launch_trigger_enabled,
            set_game_launch_trigger_enabled,
            set_discord_rpc_config,
            get_discord_rpc_status,
            set_discord_rpc_enabled,
            set_discord_rpc_activity,
            set_active_game_map,
            toggle_overlay_visibility,
            minimize_overlay,
            close_overlay,
            show_arcade_invite_toast,
            hide_arcade_invite_toast,
            accept_arcade_invite_and_show_main,
            show_reshade_banner,
            show_squad_linkup_toast,
            hide_squad_linkup_toast,
            show_after_action_report,
            hide_after_action_report,
            get_watcher_status,
            restart_watcher,
            browse_install_folder,
            install_lootwatch_to_dir,
            snap_overlay_to_anchor,
            open_mini_pin_window,
            close_mini_pin_window,
            open_arcade_game_window,
            close_arcade_game_window,
            open_compare_window,
            close_compare_window,
            open_loot_calibrator_window,
            close_loot_calibrator_window
        ])
        .run(tauri::generate_context!())
        .expect("Error while running LootWatch Tauri overlay");
}
