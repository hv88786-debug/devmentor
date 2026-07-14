import React from "react";

import { INK, ACCENT } from "../config/theme";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render-time errors anywhere in the tree below it.
 *
 * Previously any uncaught error while rendering a screen (Landing,
 * Blueprint Result, Export Center, etc.) blanked the entire page with
 * no recovery path. This shows a minimal fallback with a reload
 * action instead, matching the app's existing dark theme.
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error("Unhandled render error:", error, info.componentStack);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        className="min-h-screen w-full flex flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: INK }}
      >
        <h1 className="text-[28px] font-semibold text-slate-100">
          Something went wrong.
        </h1>
        <p className="mt-3 text-[15px] text-slate-400 max-w-md">
          An unexpected error occurred while rendering this page. Reloading
          usually fixes it.
        </p>
        <button
          type="button"
          onClick={() => window.location.assign("/")}
          className="mt-7 px-5 py-2.5 rounded-lg text-[14px] font-medium text-white transition-opacity duration-200 hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C]"
          style={{ backgroundColor: ACCENT }}
        >
          Back to home
        </button>
      </div>
    );
  }
}
