import axios from "axios";

/**
 * Extracts a human-readable error message from an API error.
 *
 * The backend returns errors in this shape:
 *   { error: string, details?: [...] }   — for AppError / validation errors
 *   { error: 'Internal server error' }   — for unexpected server errors
 *
 * Falls back to `fallback` when no message can be extracted.
 */
export function getApiError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === "object") {
      if (typeof data.error === "string" && data.error) {
        return data.error;
      }
      if (typeof data.message === "string" && data.message) {
        return data.message;
      }
      // Validation errors include a details array
      if (Array.isArray(data.details) && data.details.length > 0) {
        return data.details
          .map((d: { message: string }) => d.message)
          .join(", ");
      }
    }
  }
  return fallback;
}
