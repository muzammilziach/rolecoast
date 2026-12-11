import type { ApiError, FieldError } from "@rolecoast/contracts";

export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiError | null,
  ) {
    super(body?.message ?? "The request failed.");
    this.name = "ApiClientError";
  }

  get errors(): FieldError[] {
    return this.body?.errors ?? [];
  }

  get code(): string | null {
    return this.body?.code ?? null;
  }
}

export function apiErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    switch (error.status) {
      case 400:
        return error.message || "Check the highlighted fields.";
      case 401:
        return "Your session has expired. Sign in again.";
      case 404:
        return "That application no longer exists.";
      case 429:
        return "Too many requests. Wait a moment and try again.";
      default:
        if (error.status >= 500) {
          return "Something went wrong on the server. Try again.";
        }
        return error.message;
    }
  }

  return "Something went wrong. Try again.";
}
