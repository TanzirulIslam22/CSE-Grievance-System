import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-50 p-6">
          <div className="max-w-md rounded-xl border border-surface-200 bg-white p-6 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-surface-900">Something went wrong</h2>
            <p className="mt-2 text-sm text-surface-600">
              {this.state.error?.message || "An unexpected error occurred while rendering this page."}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign("/dashboard")}
              className="btn-primary mt-4"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
