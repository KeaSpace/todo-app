import { Component, type ErrorInfo, type ReactNode } from "react";
import type {ErrorBoundaryProps, ErrorBoundaryState} from "../type/type";



export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          aria-live="assertive"
          className="pt-24 p-8 pl-32 flex flex-col items-center justify-center text-center gap-4"
        >
          <div className="max-w-md w-full border-2 border-red-300 bg-red-50 rounded-lg p-6 shadow-md flex flex-col gap-4">
            <h1 className="text-xl font-bold text-red-800">
              {this.props.fallbackTitle || "Something went wrong"}
            </h1>

            <p className="text-sm text-gray-800">
              {this.state.errorMessage}
            </p>

            <div className="flex justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
              >
                Try again
              </button>

              <button
                type="button"
                onClick={() => window.location.assign("/")}
                className="cursor-pointer rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500 transition-colors"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
