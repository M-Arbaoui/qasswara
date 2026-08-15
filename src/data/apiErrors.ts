/**
 * Typed API errors — every failure mode is its own class, never a generic
 * Error. Repositories and the UI can distinguish exactly what went wrong
 * without inspecting a string.
 */
export abstract class ApiError extends Error {
  abstract readonly kind: string;
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

export class NetworkError extends ApiError {
  readonly kind = "network" as const;
  constructor() {
    super("Couldn't reach the WarEra API — check your connection.");
  }
}

export class NotFoundError extends ApiError {
  readonly kind = "not_found" as const;
  constructor(status = 404) {
    super("Requested data was not found.", status);
  }
}

export class RateLimitError extends ApiError {
  readonly kind = "rate_limited" as const;
  constructor(status = 429) {
    super("Too many requests — rate limited.", status);
  }
}

export class InvalidResponseError extends ApiError {
  readonly kind = "invalid_response" as const;
  /** When set, this was a validation failure — the reasons come from Zod. */
  readonly validationIssues?: string[];
  constructor(message = "Received an unexpected response shape.", validationIssues?: string[]) {
    super(message);
    this.validationIssues = validationIssues;
  }
}

export class TimeoutError extends ApiError {
  readonly kind = "timeout" as const;
  constructor() {
    super("The request took too long and was cancelled.");
  }
}

export class UnknownApiError extends ApiError {
  readonly kind = "unknown" as const;
  constructor(status?: number) {
    super("The WarEra API returned an unexpected error.", status);
  }
}

export function classifyHttpError(status: number): ApiError {
  if (status === 404) return new NotFoundError(status);
  if (status === 429) return new RateLimitError(status);
  if (status >= 500) return new UnknownApiError(status);
  return new UnknownApiError(status);
}

export function classifyThrown(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof DOMException && error.name === "AbortError") return new TimeoutError();
  if (error instanceof TypeError) return new NetworkError();
  return new UnknownApiError();
}
