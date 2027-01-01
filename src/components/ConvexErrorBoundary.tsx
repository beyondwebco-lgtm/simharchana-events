"use client";

import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Catches Convex query errors (for example if functions have not been pushed
 * yet or the deployment is temporarily unreachable) so the UI displays a clear
 * error message rather than crashing or falling back to fake data.
 */
export class ConvexErrorBoundary extends React.Component<
  { fallbackTitle?: string; children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { fallbackTitle?: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Unable to connect to the database right now.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto max-w-2xl border border-antique-gold/50 bg-cream px-6 py-12 text-center"
        >
          <p className="editorial-label">Connection Notice</p>
          <h3 className="mt-3 font-serif text-3xl font-normal text-charcoal">
            {this.props.fallbackTitle || "Unable to load events from Convex"}
          </h3>
          <p className="mt-3 text-sm font-light leading-relaxed text-warm-grey">
            We could not reach the live database right now. Make sure the Convex
            backend functions have been deployed and{" "}
            <code className="text-charcoal">NEXT_PUBLIC_CONVEX_URL</code> is
            configured correctly.
          </p>
          <p className="mt-3 text-xs text-warm-grey/80">{this.state.message}</p>
        </div>
      );
    }

    return this.props.children;
  }
}
