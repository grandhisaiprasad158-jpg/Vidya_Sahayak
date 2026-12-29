import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-parchment text-ink flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-parchment-line rounded-xl p-8">
            <p className="text-xs font-medium tracking-wider text-gold-royal mb-2">
              Something interrupted the view
            </p>
            <h1 className="font-display text-2xl font-semibold text-emerald-royal mb-3">
              Unable to display this page
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed mb-6 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="px-5 py-2.5 text-sm font-medium bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors royal-focus"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
