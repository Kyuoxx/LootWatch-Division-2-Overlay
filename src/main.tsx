import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Disable the browser/WebView2 right-click context menu completely everywhere in LootWatch
window.addEventListener(
  'contextmenu',
  (e) => {
    e.preventDefault();
  },
  { capture: true }
);

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('[LootWatch UI ErrorBoundary]', error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="w-screen h-screen bg-[#0D0F14] text-slate-100 p-4 flex flex-col justify-center gap-3 font-sans">
          <div className="text-sm font-bold text-rose-400">
            LootWatch UI Error Caught
          </div>
          <pre className="text-[11px] font-mono bg-black/50 border border-rose-500/40 rounded p-3 overflow-auto max-h-60 text-rose-100 whitespace-pre-wrap break-words">
            {this.state.error.message}
            {'\n'}
            {this.state.error.stack}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="self-start px-3 py-1.5 rounded bg-[#FF6B00] text-black text-xs font-bold hover:brightness-110"
          >
            Reload Overlay
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
