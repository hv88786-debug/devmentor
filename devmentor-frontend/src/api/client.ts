/**
 * Reusable Axios client for the DevMentor backend.
 *
 * Every API module (blueprint, and any future ones) should import
 * `apiClient` from here rather than constructing its own Axios
 * instance, so timeout, base URL, and error normalization stay
 * consistent across the app.
 */

import axios, { AxiosError, type AxiosInstance } from "axios";

const DEFAULT_BASE_URL = "http://localhost:8000";
const DEFAULT_TIMEOUT_MS = 30_000;

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_BASE_URL;

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Normalized error shape every API module should throw, so hooks and
 * UI code never need to know about Axios internals.
 */
export class ApiError extends Error {
  /** HTTP status code, or `null` for network/timeout failures. */
  public readonly status: number | null;
  /** True when the request never reached the server (offline, DNS, timeout). */
  public readonly isNetworkError: boolean;

  constructor(message: string, status: number | null, isNetworkError: boolean) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

/** Fallback messages by HTTP status, used when the response has no
 * usable (string) `detail` field — e.g. a proxy returning an HTML
 * error page instead of JSON. */
const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: "That request wasn't valid. Please check your input and try again.",
  401: "You're not authorized to do that.",
  403: "You don't have permission to do that.",
  404: "That resource couldn't be found.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "The server ran into a problem. Please try again.",
  502: "The server is temporarily unavailable. Please try again shortly.",
  503: "The service is temporarily unavailable. Please try again shortly.",
  504: "The server took too long to respond. Please try again.",
};

function fallbackMessageForStatus(status: number): string {
  if (STATUS_FALLBACK_MESSAGES[status]) {
    return STATUS_FALLBACK_MESSAGES[status];
  }
  if (status >= 500) {
    return "The server ran into a problem. Please try again.";
  }
  return "The server returned an unexpected error.";
}

/**
 * Convert any error thrown by an Axios call into an `ApiError`.
 * Use this in a `catch` block inside each API module function.
 */
export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ detail?: unknown }>;

    if (axiosError.code === "ECONNABORTED") {
      return new ApiError(
        "The request timed out. Please try again.",
        null,
        true
      );
    }

    if (!axiosError.response) {
      // Distinguish "browser is offline" from "request never reached
      // the server for some other reason" (DNS failure, CORS, etc.)
      const offline =
        typeof navigator !== "undefined" && navigator.onLine === false;
      return new ApiError(
        offline
          ? "You appear to be offline. Check your connection and try again."
          : "Could not reach the server. Please try again.",
        null,
        true
      );
    }

    const { status, data } = axiosError.response;
    // Only trust `detail` if it's actually a string — a malformed or
    // non-JSON error body (or an unflattened validation-error list)
    // must never be rendered directly, or the UI risks showing
    // "[object Object]".
    const detail = typeof data?.detail === "string" ? data.detail : null;

    return new ApiError(detail ?? fallbackMessageForStatus(status), status, false);
  }

  return new ApiError("Something went wrong. Please try again.", null, false);
}
