import { useState } from 'react';
import { X, Copy, Check, Terminal, FileCode2 } from 'lucide-react';

interface WindowsSetupModalProps {
  onClose: () => void;
}

const SETUP_STEPS = [
  {
    id: 'deps',
    title: '1. Install Node & Tauri v2 dependencies',
    command: 'npm install',
    note: 'Requires Node.js 20+, Rust (rustup.rs), and Windows WebView2 (pre-installed on Windows 10/11).',
  },
  {
    id: 'env',
    title: '2. Configure Supabase & DivGaming credentials',
    command: 'copy .env.example .env',
    note: 'Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_DIVGAMING_API_KEY in .env.',
  },
  {
    id: 'dev',
    title: '3. Launch 440×760 floating overlay on Windows',
    command: 'npm run tauri dev',
    note: 'Starts the frameless transparent HUD with System Tray, TheDivision2.exe watcher, Rust CORS-free proxy, and F9 (rebindable) / Alt+K global hotkeys.',
  },
  {
    id: 'build',
    title: '4. Verify Rust & build standalone Windows installer',
    command: 'npm run build && npm run tauri build',
    note: 'Compiles TypeScript + Cargo release binary (.exe / .msi) optimized for zero gameplay FPS impact.',
  },
];

const KEY_FILES = [
  {
    id: 'tauri-conf',
    path: 'src-tauri/tauri.conf.json',
    summary: '440×760 transparent, borderless, alwaysOnTop + lootwatch:// deep-link',
    snippet: `{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "LootWatch",
  "version": "1.0.0",
  "identifier": "com.kyuox.lootwatch.overlay",
  "app": {
    "windows": [{
      "label": "main",
      "width": 440,
      "height": 760,
      "transparent": true,
      "decorations": false,
      "alwaysOnTop": true,
      "resizable": true
    }]
  },
  "plugins": {
    "deep-link": { "desktop": { "schemes": ["lootwatch"] } }
  }
}`,
  },
  {
    id: 'lib-rs',
    path: 'src-tauri/src/lib.rs',
    summary: 'Rust fetch_external_url + TheDivision2.exe 3s watcher + System Tray + F9 / Alt+K hotkeys',
    snippet: `#[tauri::command]
async fn fetch_external_url(url: String, api_key: Option<String>) -> Result<String, String> {
    if !is_allowed_external_url(&url) {
        return Err(format!("Blocked unapproved external host: {url}"));
    }
    // Attaches User-Agent + X-API-Key / Authorization Bearer headers natively in Rust
    // bypassing WebView2 CORS for https://prototrack.gg and https://divgaming.com
}`,
  },
  {
    id: 'cargo',
    path: 'src-tauri/Cargo.toml',
    summary: 'Tauri v2 (tray-icon) + global-shortcut + autostart + sysinfo + reqwest',
    snippet: `[dependencies]
tauri = { version = "2", features = ["tray-icon"] }
tauri-plugin-global-shortcut = "2"
tauri-plugin-autostart = "2"
tauri-plugin-opener = "2"
tauri-plugin-deep-link = "2"
sysinfo = { version = "0.33", default-features = false, features = ["system"] }
reqwest = { version = "0.12", default-features = false, features = ["rustls-tls", "json"] }`,
  },
  {
    id: 'env',
    path: '.env.example',
    summary: 'Supabase, DivGaming API key, and OAuth callback URL',
    snippet: `VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
VITE_DIVGAMING_API_KEY="your-divgaming-api-key"
VITE_OAUTH_REDIRECT_URL="http://localhost:1420"`,
  },
];

export function WindowsSetupModal({ onClose }: WindowsSetupModalProps) {
  const [modalTab, setModalTab] = useState<'commands' | 'files'>('commands');
  const [selectedFileId, setSelectedFileId] = useState(KEY_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedFile =
    KEY_FILES.find((f) => f.id === selectedFileId) ?? KEY_FILES[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="windows-setup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[#0F1117] border border-white/15 rounded-md shadow-2xl overflow-hidden animate-modal-in">
        <div className="h-[2px] w-full bg-[#FF6B00]" />
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#FF6B00]" aria-hidden="true" />
              <h2
                id="windows-setup-title"
                className="text-base font-bold text-white tracking-wide whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                WINDOWS TAURI V2 SETUP
              </h2>
            </div>

            <div className="flex items-center gap-1 p-0.5 rounded bg-white/[0.04] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setModalTab('commands')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
                  modalTab === 'commands'
                    ? 'bg-[#FF6B00] text-[#0F1117] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Run Commands
              </button>
              <button
                type="button"
                onClick={() => setModalTab('files')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
                  modalTab === 'files'
                    ? 'bg-[#FF6B00] text-[#0F1117] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Tauri Project Files
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto hud-scroll">
          {modalTab === 'commands' ? (
            <div className="space-y-3">
              {SETUP_STEPS.map((step) => (
                <div
                  key={step.id}
                  className="p-3 rounded bg-white/[0.03] border border-white/[0.08]"
                >
                  <div className="text-xs font-semibold text-white mb-1.5">
                    {step.title}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded bg-black/50 border border-white/10">
                    <code className="font-mono text-xs text-[#FF6B00]">
                      {step.command}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopy(step.id, step.command)}
                      className="flex items-center gap-1 text-[11px] text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                    >
                      {copiedId === step.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                    {step.note}
                  </p>
                </div>
              ))}

              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                Set <strong className="text-slate-200">The Division 2</strong> to{' '}
                <strong className="text-slate-200">Borderless Windowed</strong> so
                Windows composites the always-on-top overlay directly above gameplay.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {KEY_FILES.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] font-mono whitespace-nowrap transition-colors border ${
                      selectedFile.id === file.id
                        ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <FileCode2 className="w-3 h-3 text-[#FF6B00]" aria-hidden="true" />
                    <span>{file.path}</span>
                  </button>
                ))}
              </div>

              <div className="rounded border border-white/10 bg-black/50 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-white/[0.03]">
                  <span className="text-[11px] text-slate-300 truncate">
                    {selectedFile.summary}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(selectedFile.id, selectedFile.snippet)
                    }
                    className="flex items-center gap-1 text-[11px] text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                  >
                    {copiedId === selectedFile.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy snippet</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
                  <code>{selectedFile.snippet}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
