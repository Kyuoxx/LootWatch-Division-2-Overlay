# GEMINI.md — LootWatch By Kyuox

> Project guide and working rules for AI assistants working inside `lootwatch-hud`.

## Working Rules

1. **Always explain changes in plain English.** After making edits, summarize what changed, why, and how it affects the app in clear, non-jargon language (while still linking to modified files).
2. **Create a git commit after big updates.** Whenever completing a significant feature, refactor, bug fix, or config update, stage the relevant changes and create a clear git commit on `main` so changes can always be undone.
   - Note: `git` is not on the system `PATH` on this machine. Use GitHub Desktop's bundled binary:
     `C:\Users\Faden\AppData\Local\GitHubDesktop\app-3.7.2\resources\app\git\cmd\git.exe`
   - Never commit `.env` files, signing keys (`*.key`, `*.pem`, `*.sig`), build outputs (`dist/`, `src-tauri/target/`), `node_modules/`, or `.aistudio/`.
3. **Keep cross-device parity in mind.** Supabase records (builds, wishlist, profile, friends, arcade records, map pins) share schemas and JSON codecs with **LootWatch Android** (`CustomBuildModels.kt` / `SupabaseSocialService`). Do not break field names or codec shapes without checking `src/services/supabase.ts`.
4. **Always start `npm run tauri dev` after making changes.** Close any running `lootwatch-overlay` instance if needed (single-instance lock), then launch `npm run tauri dev` outside the sandbox so changes can be previewed live on screen.

---

## Project Overview

**LootWatch By Kyuox** (`v1.0.4`, identifier `com.kyuox.lootwatch.overlay`) is a lightweight, zero-FPS-impact Windows desktop HUD overlay for *Tom Clancy's The Division 2*. It sits above the game in Borderless Windowed mode and provides live reset timers, targeted loot, vendor resets, item search/compare, wishlist & build planning, interactive DC/NYC maps, raid/incursion/hunter walkthroughs, live news, Discord Rich Presence, and an 8-Bit Queue Arcade with live 2-player challenges.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Desktop Shell** | **Tauri v2** (`@tauri-apps/api` / `@tauri-apps/cli` ^2.13, `tauri` 2) with WebView2 forced into software compositing (`--disable-gpu --disable-gpu-compositing --disable-gpu-vsync --disable-features=CalculateNativeWinOcclusion`) so it does not compete with DX12 gameplay |
| **Native Backend** | **Rust** (edition 2021) with `tokio`, `reqwest` (`rustls-tls`), `serde`/`serde_json`, `sysinfo` (process detection for `TheDivision2.exe`), `windows` (Win32 opacity/windowing), `discord-rich-presence` (local IPC), and Tauri plugins: `single-instance` (with `deep-link`), `global-shortcut`, `autostart`, `opener`, `deep-link`, `process`, `updater`, and tray icon |
| **Frontend UI** | **React 19**, **TypeScript** (~7.0), **Vite 8**, **Tailwind CSS v4** (`@tailwindcss/vite`), `lucide-react`, `motion` |
| **Cloud Backend & Sync** | **Supabase** (`@supabase/supabase-js` ^2.120) — Postgres tables, Realtime two-way sync, and Broadcast multiplayer rooms (`arcade-room:<matchId>`) |
| **Authentication & Presence** | **Discord OAuth (PKCE)** via `lootwatch://auth-callback` desktop deep-link (or `VITE_OAUTH_REDIRECT_URL` in browser preview) + **Discord Rich Presence** via native Rust IPC |
| **Live Game Intel Feeds** | **ProtoTrack.gg** (Escalation missions & targeted loot), **DivGaming** (open JSON catalog sync + community builds API + news/RSS), **Ruben Alamina** (weekly vendor reset data), and **Steam News / RSS** (`appid=2221490`) |
| **Packaging & Updates** | NSIS Windows installer (`src-tauri/windows/hooks.nsh` registers/removes `LootWatchGameTrigger` Task Scheduler auto-launch hook) + `tauri-plugin-updater` pointed at GitHub Releases (`latest.json`) |

### External Data Flow

- **In Tauri desktop builds**: external HTTP requests (ProtoTrack, DivGaming, Ruben Alamina, Steam) go through the Rust command `fetch_external_url` (`reqwest`) to avoid WebView2 CORS blocks.
- **In browser preview (`npm run dev`)**: Vite proxies `/__proxy/prototrack`, `/__proxy/divgaming`, `/__proxy/rubenalamina`, `/__proxy/steamapi`, and `/__proxy/steam` (configured in `vite.config.ts`).
- **DivGaming live catalog** (`src/services/divgaming.ts`): fetches open data JSON files (`weapons.json`, `gear.json`, `exotics.json`, `named.json`, `gearsets.json`, `brands.json`, `talents.json`, `skills.json`) on a 6-hour cache cycle and merges new items into `FULL_DIVISION2_CATALOG`.
- **Supabase tables used** (`src/services/supabase.ts`): `profiles`, `user_wishlist`, `user_builds`, `friendships`, `shared_builds`, `arcade_records`, and `map_pin_overrides`.

### Default Public Config & `.env`

Built-in default public credentials are embedded in `src/services/supabase.ts` so the app runs out of the box. To override them, copy `.env.example` to `.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_DIVGAMING_API_KEY`
- `VITE_OAUTH_REDIRECT_URL` *(browser preview only; Tauri always uses `lootwatch://auth-callback`)*

---

## Folder Layout

```text
lootwatch-hud/
├── .github/
│   └── workflows/
│       └── build-windows-debug-exe.yml  # CI workflow building LootWatch-Debug.exe
├── public/
│   ├── assets/aistudio/                 # Static exported assets/images
│   └── maps/                            # DC & NYC base map images and JSON data
├── src/
│   ├── main.tsx                         # React entry point
│   ├── App.tsx                          # Root overlay shell, window routing, hotkeys, sync wiring
│   ├── index.css                        # Global Tailwind v4 & theme styles
│   ├── assets/images/                   # Tactical backdrop imagery
│   ├── components/
│   │   ├── LootWatchHud.tsx             # Main tabbed HUD container & nav rail
│   │   ├── HudTitleBar.tsx              # Drag bar, pin/lock/opacity/window controls
│   │   ├── BottomTimerTicker.tsx        # Live UTC Daily/Weekly/Incursion reset ticker
│   │   ├── HappeningNowTab.tsx          # Escalation loot, caches, vendors
│   │   ├── SecretVendorsBanner.tsx      # Cassie Mendoza & Danny Weaver live status
│   │   ├── SearchTab.tsx                # Full Lv.40 catalog search & filters
│   │   ├── ItemDetailSidePanel.tsx      # Extended side-by-side item detail panel
│   │   ├── ItemCompareSidePanel.tsx     # Side-by-side item comparison panel
│   │   ├── WishlistTab.tsx              # Tracked target loot (Supabase synced)
│   │   ├── WorkbenchTab.tsx             # SHD Build Workbench & community/shared builds
│   │   ├── BuildCreatorGrid.tsx         # Loadout slot editor & attribute distribution
│   │   ├── BuildBreakdownWindow.tsx     # Detachable Build Breakdown pop-out
│   │   ├── MapsTab.tsx                  # Interactive DC & NYC maps with synced pins
│   │   ├── WalkthroughsTab.tsx          # Incursion, Raid, and Hunter guides
│   │   ├── WalkthroughPopoutWindow.tsx  # Floating pop-out walkthrough window
│   │   ├── NewsTab.tsx                  # Live Division 2 / Steam / DivGaming news
│   │   ├── SettingsTab.tsx              # Hotkeys, opacity, themes, Discord RPC, updater
│   │   ├── SlideOutMenuDrawer.tsx       # Profile, Discord sign-in, Friends, shared builds
│   │   ├── QueueArcadeModal.tsx         # 8-Bit Arcade hub & matchmaking invites
│   │   ├── ArcadeBattleshipGame.tsx     # Battleship (VS AI & 2P Realtime)
│   │   ├── ArcadeConnect4Game.tsx       # Connect 4
│   │   ├── ArcadePoolGame.tsx           # 3D Pixel-Art 8-Ball Pool
│   │   ├── ArcadeTetrisGame.tsx         # Tetris
│   │   ├── ArcadeTicTacToeGame.tsx      # Tic-Tac-Toe
│   │   ├── ArcadePixelSprites.tsx       # Pixel art icons & sprites
│   │   ├── ArcadeGamePopoutWindow.tsx   # Detachable arcade window
│   │   ├── ArcadeInviteToastWindow.tsx  # Always-on-top incoming invite toast
│   │   ├── BootStatusToastWindow.tsx    # "LootWatch is Online" toast on game start
│   │   ├── MiniPinWindow.tsx            # Compact mini pinned viewer window
│   │   ├── Division2AutoIcon.tsx        # Dynamic emblem/icon renderer
│   │   ├── FestiveOverlayEffects.tsx    # Seasonal holiday visual effects
│   │   ├── DiscordUnlinkedCard.tsx      # Sign-in prompt card
│   │   ├── ChangelogModal.tsx           # Version changelog dialog
│   │   ├── SetupWizard.tsx              # First-run onboarding wizard
│   │   ├── WindowsSetupModal.tsx        # Windows setup/helper modal
│   │   └── icons/                       # Auto-icon resolver, hints, vector emblems
│   ├── data/
│   │   ├── index.ts                     # Catalog combiner, search ranking, live merge
│   │   ├── weaponsExotics.ts            # Weapons & exotics catalog
│   │   ├── gearCatalog.ts               # Gear sets, brands, named gear
│   │   ├── talentsSkillsSpecs.ts        # Talents, skills, specializations
│   │   ├── modsVendors.ts               # Gear/weapon/skill mods & bundled vendor stock
│   │   ├── skillVariations.ts           # Skill variant details
│   │   ├── itemDetailEnricher.ts        # Enriches item detail views
│   │   ├── modBreakdownHelper.ts        # Mod breakdown helpers
│   │   ├── buildBreakdownAnalyzer.ts    # Build stat & synergy analyzer
│   │   ├── wishlistBuildMatcher.ts      # Matches wishlist items against builds
│   │   ├── walkthroughs.ts              # Full raid, incursion & hunter guide data
│   │   ├── walkthroughsCatalog.ts       # Walkthrough exports/types
│   │   ├── holidayThemes.ts             # Seasonal theme configs
│   │   ├── dc-map-data.json             # DC map markers/metadata
│   │   └── nyc-map-data.json            # NYC map markers/metadata
│   ├── lib/
│   │   ├── tauriOverlay.ts              # Typed wrapper around Tauri commands/events/deep-link
│   │   ├── appUpdater.ts                # GitHub Releases updater lifecycle
│   │   ├── arcadeSync.ts                # Ack/turn-based Broadcast protocol for 2P arcade
│   │   ├── arcadeAudio.ts               # Synthesized 8-bit Web Audio sound effects
│   │   ├── resetTimers.ts               # UTC daily/weekly countdown calculations
│   │   ├── secretVendors.ts             # Cassie & Danny 56-hour UTC open/closed cycle
│   │   └── themeAccents.ts              # Faction & custom hex accent palettes
│   ├── services/
│   │   ├── supabase.ts                  # Supabase client, Discord OAuth, Realtime & Android codec
│   │   ├── externalFeeds.ts             # ProtoTrack, DivGaming, Ruben Alamina & Steam parsers
│   │   └── divgaming.ts                 # DivGaming Open Data live catalog sync & cache
│   └── types/
│       └── lootwatch.ts                 # Shared TypeScript interfaces & presets
├── src-tauri/
│   ├── Cargo.toml                       # Rust dependencies & release profile
│   ├── tauri.conf.json                  # App metadata, windows, deep-link, updater, NSIS config
│   ├── build.rs                         # Tauri build script
│   ├── capabilities/default.json        # Tauri v2 window/plugin permissions
│   ├── icons/                           # App/tray icons (.png, .ico)
│   ├── windows/hooks.nsh                # NSIS install/uninstall Task Scheduler hooks
│   └── src/
│       ├── main.rs                      # Binary entry point
│       └── lib.rs                       # All Tauri commands, tray, hotkeys, Win32 opacity,
│                                        # game watcher, Discord RPC, single-instance handling
├── index.html                           # HTML shell & Google Fonts
├── package.json                         # Frontend scripts & dependencies
├── tsconfig.json                        # TypeScript configuration
├── vite.config.ts                       # Vite plugins, alias, and dev CORS proxies
├── Install-LootWatch.bat                # One-click install, signed NSIS build & setup launcher
├── build-debug-exe.bat                  # Builds debug-build\LootWatch-Debug.exe
├── metadata.json                        # App metadata
└── README.md                            # User-facing documentation
```

### Tauri Windows

Configured in `src-tauri/tauri.conf.json` and `src-tauri/capabilities/default.json`:
- Pre-declared windows: `main`, `arcade-invite-toast`, `mini-pin-window`
- Dynamic/capability-allowed windows: `build-breakdown`, `walkthrough-guide`, `arcade-game`, `boot-status-toast`, `standalone-map`

---

## How to Run the App

### Prerequisites (Windows)
- **Node.js LTS (v20+)**
- **Rust & Cargo (stable)** via `rustup`
- **Visual Studio Build Tools / Community** with *Desktop development with C++* (this machine has VS 18 BuildTools & Community installed)
- **WebView2 Runtime** (pre-installed on Windows 11)

### Common Commands

```powershell
# Install dependencies (note: Install-LootWatch.bat uses --legacy-peer-deps)
npm install --legacy-peer-deps

# Run full desktop app in dev mode (Vite on http://localhost:3000 + Tauri window)
npm run tauri dev

# Run web-only UI preview in browser (uses Vite /__proxy/* routes)
npm run dev

# Type-check TypeScript
npm run lint

# Build frontend only
npm run build

# Build unbundled debug executable (or double-click build-debug-exe.bat)
npm run tauri:build:debug

# Build production NSIS installer (or double-click Install-LootWatch.bat)
npm run tauri:build:release
```

### Default Hotkeys
- **`F9`** *(rebindable)*: Show / hide the overlay
- **`Alt + K`**: Toggle click-through HUD lock

### Known Gotchas on This Machine
- **Single-instance lock**: `tauri-plugin-single-instance` exits immediately with code `0` if an installed copy (`D:\APPS\LootWatch\lootwatch-overlay.exe`) is already running. Close it from the system tray before launching `npm run tauri dev`.
- **Sandboxed shells & MSVC**: Inside restricted sandboxes, `vswhere.exe` cannot locate Visual Studio 18's `link.exe`, so `npm run tauri dev` / Cargo builds need to run outside the sandbox.
- **`npm run lint` quirk**: `tsconfig.json` currently only excludes `dist`, so `tsc --noEmit` can hit `TS1490` on generated JS files inside `src-tauri/target/`.
- **System `git` path**: `git` is not in `PATH`; use GitHub Desktop's bundled `git.exe` listed in **Working Rules** above.
- **Version bumps**: Keep version strings synced across `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and `APP_FALLBACK_VERSION` in `src/lib/appUpdater.ts`.
