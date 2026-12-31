import React from 'react';

interface TabErrorBoundaryProps {
  tabName?: string;
  children: React.ReactNode;
}

interface TabErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Lightweight per-tab error boundary so an unexpected feed or UI error inside one tab
 * never blanks the whole LootWatch overlay, hotkeys, or background game watcher.
 */
export class TabErrorBoundary extends React.Component<
  TabErrorBoundaryProps,
  TabErrorBoundaryState
> {
  constructor(props: TabErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): TabErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error(`[LootWatch] Error in ${this.props.tabName || 'panel'}:`, error);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-5 text-center gap-3">
          <div className="max-w-xs w-full rounded-lg border border-white/10 bg-[#111520] p-4 space-y-2">
            <p className="text-xs font-bold tracking-wider uppercase text-slate-200">
              {this.props.tabName ? `${this.props.tabName} hit an error` : 'Panel hit an error'}
            </p>
            <p className="text-[10.5px] text-slate-400 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleRetry}
              className="mt-1 px-3 py-1.5 rounded text-[10.5px] font-semibold bg-[var(--accent-color)] text-[#0D0F14] hover:brightness-110 transition-all"
            >
              Reload Panel
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
