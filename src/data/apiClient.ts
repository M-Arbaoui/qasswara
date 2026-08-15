import { ApiError, classifyHttpError, classifyThrown } from "./apiErrors";
import { cacheGet, cacheSet, cacheKey } from "./cache";

/**
 * Centralized API client. Handles request/retry/timeout/headers/error
 * normalization only — no business logic, no domain mapping. Repositories
 * call this; UI never does.
 *
 * Requests go through the Vercel proxy (api/warera/[...path].ts), never
 * directly to the WarEra API/Gateway from the browser.
 */
export type ApiResult<T> =
  | {
      status: "ok";
      data: T;
      durationMs: number;
      httpStatus?: number;
      headers?: Record<string, string>;
      servedFromCache: boolean;
    }
  | { status: "error"; error: ApiError; durationMs: number; httpStatus?: number; headers?: Record<string, string> };

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_RETRIES = 2;
const RETRY_DELAY_MS = 500;

// Per-endpoint cache TTLs. Player: 5 min. Battle: 30 sec (fast-moving —
// active battles change frequently). Endpoints not listed default to no
// caching. Failed requests are NEVER cached — see below.
const CACHE_TTL_MS: Record<string, number> = {
  "user.getUserLite": 5 * 60 * 1000,
  "battle.getBattles": 30 * 1000,
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function devLog(endpoint: string, durationMs: number, status: string, payloadSize?: number) {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug(
      `[QASWARA API] ${endpoint} — ${status} — ${durationMs}ms` +
        (payloadSize !== undefined ? ` — ${payloadSize}B` : "")
    );
  }
}

export function buildRequestUrl(endpoint: string, params: Record<string, unknown>): string {
  return `/api/warera/${endpoint}?input=${encodeURIComponent(JSON.stringify(params))}`;
}

export async function apiRequest<T>(
  endpoint: string,
  params: Record<string, unknown> = {},
  options: { retries?: number; timeoutMs?: number; forceRefresh?: boolean } = {}
): Promise<ApiResult<T>> {
  const { retries = DEFAULT_RETRIES, timeoutMs = DEFAULT_TIMEOUT_MS, forceRefresh = false } = options;
  const key = cacheKey(endpoint, params);
  const ttl = CACHE_TTL_MS[endpoint];

  if (!forceRefresh && ttl) {
    const cached = cacheGet<T>(key);
    if (cached !== undefined) {
      devLog(endpoint, 0, "cache-hit");
      return { status: "ok", data: cached, durationMs: 0, servedFromCache: true };
    }
  }

  const url = buildRequestUrl(endpoint, params);
  let lastError: ApiError | undefined;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const start = performance.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      const durationMs = Math.round(performance.now() - start);
      const headers: Record<string, string> = {};
      if (response.headers && typeof response.headers.forEach === "function") {
        response.headers.forEach((value: string, key: string) => {
          headers[key] = value;
        });
      }

      if (!response.ok) {
        lastError = classifyHttpError(response.status);
        devLog(endpoint, durationMs, `http-${response.status}`);
        // Retry server errors and rate limits; not 404.
        if ((response.status >= 500 || response.status === 429) && attempt < retries) {
          await delay(RETRY_DELAY_MS * (attempt + 1));
          continue;
        }
        // Never cache a failed request.
        return { status: "error", error: lastError, durationMs, httpStatus: response.status, headers };
      }

      const text = await response.text();
      devLog(endpoint, durationMs, "success", text.length);

      let data: T;
      try {
        data = JSON.parse(text) as T;
      } catch {
        return {
          status: "error",
          error: classifyThrown(new SyntaxError("JSON parse failed")),
          durationMs,
          httpStatus: response.status,
          headers,
        };
      }

      if (ttl) cacheSet(key, data, ttl);
      return {
        status: "ok",
        data,
        durationMs,
        httpStatus: response.status,
        headers,
        servedFromCache: false,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      const durationMs = Math.round(performance.now() - start);
      lastError = classifyThrown(err);
      devLog(endpoint, durationMs, lastError.kind);
      if (attempt < retries && (lastError.kind === "network" || lastError.kind === "timeout")) {
        await delay(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }
      // Never cache a failed request.
      return { status: "error", error: lastError, durationMs };
    }
  }

  return {
    status: "error",
    error: lastError ?? classifyThrown(new Error("unknown")),
    durationMs: 0,
  };
}
