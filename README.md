# LootWatch By Kyuox *(Beta)*

> **Status: Beta (`v0.2.0-beta.3`)** — Actively developed and tested with the squad. Earlier `v1.x` and Alpha releases remain archived under older tags.

A lightweight, zero-FPS-impact Windows desktop overlay for **Tom Clancy's The Division 2** (Borderless Windowed mode). Built with **Tauri v2**, **React 19**, **TypeScript**, and **Rust**.

---

## Download (Pre-Alpha)

Download the latest signed Windows installer from the **Releases** page:
**[LootWatch Releases](https://github.com/Kyuoxx/LootWatch-Division-2-Overlay/releases)**

- **Installer:** `LootWatch_<version>_x64-setup.exe` (recommended) or `.msi`
- **Auto-Updates:** Built-in updater checks GitHub Releases automatically (`Settings → App Updates`).
  - *Moving from an older `v1.2.x` build?* Install **`v0.1.0-alpha.1`** once manually — after that, every future Alpha build updates automatically inside the app.

---

## Key Features

- **Happening Now:** Live UTC reset timers, Escalation missions, caches & schematics, Cassie Mendoza & Danny Weaver vendor cycle, and weekly vendor stock.
- **Full Item Search & Compare:** Level 40 catalog with side-by-side details, stat comparisons, and official Division 2 PNG icons.
- **Wishlist & Build Workbench:** Cloud-synced across PC & **LootWatch Android** via Supabase Realtime.
- **Interactive Maps (10× Zoom):** Tactical DC & NYC maps with synced pins and resizable markers.
- **Walkthroughs:** Pop-out Raid, Incursion, Exotic, and Hunter guides.
- **Discord & Friends:**
  - Discord OAuth login, friend list, build exchanges, and co-op play streaks.
  - **100% local Windows OCR activity tracking** *(zero API keys, zero outside costs, zero screenshots leaving your PC)*: detects **Free Roaming**, **Guardians Hunt** (*Echoes of Central Park*), **Strongholds**, **Missions**, **Control Points**, **Bounties**, **Raids**, **Incursions**, **Dark Zone**, **Countdown**, **The Summit**, **Descent**, **Conflict**, difficulty, live **AFK**, and **Solo / In Squad (X/4)**.
- **Native Notifications:**
  - **`LOOTWATCH Active`** banner when launching The Division 2 (`420×78`, matches your active theme).
  - Bottom-left **Friend Online / Joined Squad** toasts, **10-minute Reset Warnings**, and a clean **Session Recap** toast when closing The Division 2.
- **8-Bit Queue Arcade:** Play Battleship, Connect 4, 8-Ball Pool, Tetris, or Tic-Tac-Toe solo or live 2-player with friends.

---

## Default Hotkeys

| Hotkey | Action |
| --- | --- |
| **`F9`** *(rebindable)* | Show / hide the overlay |
| **`Alt + K`** | Toggle click-through HUD mode |

---

## Development

```powershell
# Install dependencies
npm install --legacy-peer-deps

# Run desktop overlay in dev mode
npm run tauri dev

# Type-check TypeScript
npm run lint

# Build & publish a signed Pre-Alpha release
.\release.ps1 -Version "0.1.0-alpha.1" -NotesFile "notes.md" -PreRelease
```

---

## Code Signing Policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

- **Maintainers & Approvers:** Kyuox (`@Kyuoxx`)
- **Build & Signing:** All official Windows releases are built transparently from this public GitHub repository via GitHub Actions.
- **Privacy:** LootWatch runs 100% local Windows OCR for activity detection — no screenshots leave your computer and no paid external tracking APIs are used.

---

*Unofficial fan-made companion overlay. Not affiliated with Ubisoft or Massive Entertainment.*
