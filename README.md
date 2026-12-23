# LootWatch By Kyuox — The Division 2 Windows Desktop Overlay

A lightweight, zero-FPS-impact Windows HUD overlay for **Tom Clancy's The Division 2**, built with **Tauri v2**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Rust**, and **Supabase Realtime**.

Designed to sit cleanly above *The Division 2* in **Borderless Windowed** mode, LootWatch keeps live rotations, vendor stock, item lookups, build planning, Raid/Incursion/Hunter walkthroughs, Discord Rich Presence, and an 8-Bit Queue Arcade one hotkey away.

---

## Key Features

### Live Division 2 Intel (`Happening Now`)
- **Escalation Missions & Requisition Caches**: Live synced from **ProtoTrack.gg** via a native Rust HTTP client (`fetch_external_url`) to bypass browser CORS limits.
- **Secret Vendors Active (Cassie Mendoza & Danny Weaver)**: Collapsible live status header using canonical UTC open/closed cycles with exact countdowns, locations, and stock.
- **Weekly Vendors Reset**: Collapsible vendor stock across White House, Haven, The Castle, Countdown Vendor, Clan Vendor, DZ East/South/West, Cassie Mendoza, and Danny Weaver.
- **UTC Reset Ticker & Pinned Local Clock**: Live countdowns for Daily, Weekly, and Incursion resets (with a Static Zero-Animation mode option in Settings) plus a live local clock pinned beneath Settings in the left navigation rail.

### Full Lv.40 Database, Side-by-Side Detail & Compare (`Search`)
- Complete Division 2 catalog covering **Exotics, Weapons, Named Gear, Gear Sets, Brand Sets, Talents, Specializations, Skills, Gear Mods, Weapon Mods, and Caches** with **How & Where To Obtain** guides.
- **Side-by-Side Item Detail & Stat Graph**: Clicking any item in Search or Wishlist seamlessly extends the overlay to the right (`+340px`) without shrinking or shifting the main window.
- **Side-by-Side Item Comparison**: Compare weapons, armor, and stats directly side-by-side in an expanded view.

### Wishlist & SHD Build Workbench (`Wishlist` & `Builds`)
- **Compact Wishlist Cards**: Track target loot with two-way **Supabase Realtime** sync across Windows, Web, and Android, and click any card to open the side-by-side detail panel.
- **SHD Build Workbench**: Assemble full loadouts with core attribute distributions, Division 2 auto-icons, Community Builds import, **Friend Build Sharing** (`shared_builds`), and a detachable **Build Breakdown** pop-out window.

### Complete Walkthroughs & Pop-Out Guide (`Walkthroughs`)
- **Incursions & Raids**: Step-by-step numbered mechanic walkthroughs paired with separate **Tips & Recommended Team Comp** cards for **Paradise Lost**, **Broken Rain**, **Operation Dark Hours**, and **Operation Iron Horse**.
- **Secret Hunters**: Full trigger conditions, time-of-day windows, exact landmarks, and interactive mask/key completion checklists.
- **Always-on-Top Pop-Out Window**: Detach any guide into a dedicated floating walkthrough window while playing.

### Live News (`News`)
- Live Division 2 SHD Wire articles and patch notes fetched natively through Rust.

### 8-Bit Queue Arcade (`Arcade`)
- Play built-in retro pixel-art minigames while matchmaking or waiting on clan mates:
  - **8-Bit Battleship**
  - **8-Bit Tic-Tac-Toe**
  - **3D Pixel-Art 8-Ball Pool**
- Supports **VS AI** and **Live 2-Player Friend Challenges** over Supabase Realtime Broadcast, complete with Head-to-Head W/L tracking, synthesized 8-bit Web Audio sound effects, and a floating always-on-top incoming invite toast.

### Discord OAuth, Friends & Live Discord Rich Presence
- **Discord Sign-In**: PKCE OAuth flow via the `lootwatch://auth-callback` desktop deep-link, syncing your Wishlist, Builds, Friends, Profile Showcase, and custom Agent greeting across devices.
- **Native Discord Rich Presence**: Automatically updates your Discord status via local IPC when `TheDivision2.exe` is running, displaying your selected activity and live elapsed session timer.

### Zero-FPS-Impact Windows Overlay Architecture
- **GPU-Free WebView2 Rendering**: Launches WebView2 with `--disable-gpu --disable-gpu-compositing --disable-gpu-vsync` so the overlay runs in lightweight 2D software compositing and never competes with *The Division 2*'s DirectX 12 GPU queue.
- **Native Win32 DWM Opacity & SHD Border Glow**: Smooth window opacity slider (`40%–100%`) with a crisp `#FF6B00` SHD orange border highlight directly on the main overlay container—zero extra dimmer windows and zero FPS impact.
- **Persistent Window Bounds & System Tray**: Remembers exact window size and monitor position across launches, minimizes cleanly to the Windows System Tray, and supports optional **Start with Windows** (`tauri-plugin-autostart`).
- **Automatic Game Detection**: Watches for `TheDivision2.exe` in the background and shows a non-intrusive `"LootWatch is Online"` top-left toast when your game starts.
- **Built-In Auto-Updater**: Silent startup checks and a manual **Check for Updates** card in Settings powered by `tauri-plugin-updater` and GitHub Releases.

---

## Default Hotkeys & Controls

| Shortcut / Control | Action |
| :--- | :--- |
| **`F9`** *(rebindable in Settings)* | Show or hide the LootWatch overlay from anywhere in Windows |
| **`Alt + K`** *(or Lock button)* | Toggle **Click-Through HUD Lock** so mouse clicks pass straight to the game |
| **Pin Button** | Keep the overlay pinned above gameplay without dimming the screen |
| **Title Bar Drag** | Reposition the overlay anywhere on any monitor |
| **System Tray Icon** | Toggle visibility, open settings, or quit LootWatch |

> **Recommended Game Setting:** Set *The Division 2* display mode to **Windowed (Fullscreen) / Borderless Windowed** so Windows composites the overlay directly above gameplay.

---

## Quick Start (Windows One-Click Build & Install)

### Prerequisites
- **Windows 10 / 11** (WebView2 Runtime included by default on Windows 11)
- **Node.js (LTS v20+)** — https://nodejs.org/
- **Rust & Cargo (stable)** — https://rustup.rs/
- **Visual Studio Build Tools** with the **Desktop development with C++** workload (required by Rust/Tauri on Windows)

### Option 1: One-Click Installer Script (Recommended)
Double-click **`Install-LootWatch.bat`** in the project root. It will:
1. Verify Node.js and Rust/Cargo are installed.
2. Run `npm install --legacy-peer-deps`.
3. Compile the production Windows NSIS installer via `npm run tauri build`.
4. Automatically launch the generated `src-tauri\target\release\bundle\nsis\*-setup.exe` installer.

Built-in default public keys are already included so LootWatch works immediately after installation with zero `.env` configuration required.

### Option 2: Manual CLI Commands

```bash
# 1. Install frontend dependencies
npm install --legacy-peer-deps

# 2. Run in desktop development mode (Vite + Tauri)
npm run tauri dev

# 3. Run web-only UI preview on http://localhost:3000
npm run dev

# 4. Type-check TypeScript
npm run lint

# 5. Build production Windows NSIS installer
npm run tauri:build:release

# 6. Build unbundled debug executable (or double-click build-debug-exe.bat)
npm run tauri:build:debug
```

---

## Optional Environment Variables

LootWatch works out of the box using built-in defaults. To point to your own Supabase project or DivGaming API key, copy `.env.example` to `.env` and set any overrides:

```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
VITE_DIVGAMING_API_KEY="your-divgaming-api-key"

# Browser preview only — Tauri desktop builds automatically use lootwatch://auth-callback
VITE_OAUTH_REDIRECT_URL="http://localhost:3000"
```

---

## Auto-Updater & GitHub Releases

LootWatch uses Tauri v2's `tauri-plugin-updater` configured in `src-tauri/tauri.conf.json`:
- **Endpoint**: `https://github.com/Kyuoxx/LootWatch-Division-2-Overlay/releases/latest/download/latest.json`
- **Artifacts**: `"createUpdaterArtifacts": true` generates signed updater bundles alongside the NSIS setup installer.

To publish signed updates to your own fork or release channel:
1. Generate a Tauri signing keypair: `npx tauri signer generate -w ~/.tauri/lootwatch.key`.
2. Paste the generated public key into `plugins.updater.pubkey` in `src-tauri/tauri.conf.json` and update `plugins.updater.endpoints` if using a different repository.
3. Export `TAURI_SIGNING_PRIVATE_KEY` (and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` if set) before running `npm run tauri build`, then upload the generated installer, `.sig`, and `latest.json` to your GitHub Release.

A GitHub Actions workflow (`.github/workflows/build-windows-debug-exe.yml`) is also included to automatically build and upload `LootWatch-Debug.exe` artifacts on push or manual dispatch.

---

## Project Structure

```text
├── src/
│   ├── App.tsx                  # Main overlay shell, window sizing, hotkeys, and pop-out router
│   ├── components/              # Tabs (HappeningNow, Search, Wishlist, Builds, Walkthroughs, News),
│   │                            # Arcade minigames, Settings, Friends/Profile drawers, & pop-out windows
│   ├── data/                    # Division 2 item catalogs, walkthroughs, vendors, and build data
│   ├── services/                # Supabase client, Realtime sync, ProtoTrack/DivGaming/Ruben feeds, updater
│   └── types/                   # Shared TypeScript interfaces
├── src-tauri/
│   ├── src/lib.rs               # Rust backend: CORS-free HTTP fetch, Win32 opacity/dimmer, hotkeys,
│   │                            # tray, process watcher (TheDivision2.exe), & Discord Rich Presence
│   ├── capabilities/            # Tauri v2 plugin permissions
│   ├── Cargo.toml               # Rust dependencies & Tauri plugins
│   └── tauri.conf.json          # App metadata, windows, deep-link, updater, and NSIS bundle config
├── Install-LootWatch.bat        # One-click Windows build & NSIS installer launcher
├── build-debug-exe.bat          # Quick local debug .exe build script
└── .github/workflows/           # Automated Windows debug build workflow
```
