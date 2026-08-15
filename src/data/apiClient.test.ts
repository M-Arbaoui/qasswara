import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiRequest } from "./apiClient";
import { NotFoundError, RateLimitError, NetworkError, TimeoutError } from "./apiErrors";

describe("apiRequest", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns ok with parsed JSON on a successful response", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ hello: "world" }),
    });

    const result = await apiRequest<{ hello: string }>("user.getUserLite", { userId: "1" });
    expect(result.status).toBe("ok");
    if (result.status === "ok") expect(result.data.hello).toBe("world");
  });

  it("normalizes a 404 into not_found without retrying", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValue({ ok: false, status: 404, text: async () => "" });

    const result = await apiRequest("user.getUserLite", { userId: "missing" });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.kind).toBe("not_found");
    expect(mockFetch).toHaveBeenCalledTimes(1); // no retry for 404
  });

  it("retries on 500 and eventually returns an UnknownApiError", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValue({ ok: false, status: 500, text: async () => "" });

    const result = await apiRequest("battle.getBattles", {}, { retries: 2 });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.kind).toBe("unknown");
    expect(mockFetch).toHaveBeenCalledTimes(3); // initial + 2 retries
  }, 10000);

  it("normalizes a network failure (TypeError) as 'network'", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));

    const result = await apiRequest("battle.getBattles", {}, { retries: 0 });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error.kind).toBe("network");
  });

  it("never throws — always resolves to a result", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockRejectedValue(new Error("something unexpected"));

    // Unique key — must not collide with any other test's cached response,
    // or this would silently hit cache instead of exercising the reject path.
    const result = await apiRequest(
      "user.getUserLite",
      { userId: "never-throws-unique" },
      { retries: 0 }
    );
    expect(result.status).toBe("error");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("caches a successful cacheable endpoint response", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ cached: true }),
    });

    await apiRequest("user.getUserLite", { userId: "cache-test" });
    const result = await apiRequest("user.getUserLite", { userId: "cache-test" });

    expect(result.status).toBe("ok");
    expect(mockFetch).toHaveBeenCalledTimes(1); // second call served from cache
  });

  it("forceRefresh bypasses the cache", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ x: 1 }),
    });

    await apiRequest("user.getUserLite", { userId: "force-test" });
    await apiRequest("user.getUserLite", { userId: "force-test" }, { forceRefresh: true });

    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("404 produces an actual NotFoundError instance, not a generic error", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValue({ ok: false, status: 404, text: async () => "" });

    const result = await apiRequest("user.getUserLite", { userId: "typed-404-test" });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error).toBeInstanceOf(NotFoundError);
  });

  it("429 produces an actual RateLimitError instance", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValue({ ok: false, status: 429, text: async () => "" });

    const result = await apiRequest("user.getUserLite", { userId: "typed-429-test" }, { retries: 0 });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error).toBeInstanceOf(RateLimitError);
  });

  it("a TypeError (fetch network failure) produces an actual NetworkError instance", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));

    const result = await apiRequest("battle.getBattles", {}, { retries: 0 });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error).toBeInstanceOf(NetworkError);
  });

  it("an AbortError (timeout) produces an actual TimeoutError instance", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockRejectedValue(new DOMException("aborted", "AbortError"));

    const result = await apiRequest("battle.getBattles", {}, { retries: 0 });
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.error).toBeInstanceOf(TimeoutError);
  });

  it("never caches a failed request — a subsequent success is not shadowed by a prior failure", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 404, text: async () => "" })
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) });

    const first = await apiRequest("user.getUserLite", { userId: "never-cache-failure-test" });
    expect(first.status).toBe("error");

    const second = await apiRequest("user.getUserLite", { userId: "never-cache-failure-test" });
    expect(second.status).toBe("ok"); // not served from a cached failure
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
