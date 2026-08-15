import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { playerRepository } from "./PlayerRepository";
import { battleRepository } from "./BattleRepository";
import { searchRepository } from "./SearchRepository";
import playerExample from "../__fixtures__/playerExample.json";
import battleExample from "../__fixtures__/battleExample.json";
import searchExample from "../__fixtures__/searchExample.json";

function mockJsonResponse(body: unknown) {
  return { ok: true, status: 200, text: async () => JSON.stringify(body) };
}

describe("SearchRepository", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns ok with the real captured example shape", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockJsonResponse(searchExample));
    const result = await searchRepository.searchAnything("majima");
    expect(result.status).toBe("ok");
    if (result.status === "ok") expect(result.value.hasData).toBe(true);
  });

  it("rejects a response that fails schema validation rather than passing it through", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockJsonResponse({ userIds: "not-an-array" }));
    const result = await searchRepository.searchAnything("majima");
    expect(result.status).toBe("insufficient_data");
  });
});

describe("PlayerRepository", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("getByHandle: search then getUserLite, end to end, using real captured shapes", async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch
      .mockResolvedValueOnce(mockJsonResponse(searchExample)) // search.searchAnything
      .mockResolvedValueOnce(mockJsonResponse(playerExample)); // user.getUserLite

    const result = await playerRepository.getByHandle("majima");
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.handle).toBe(playerExample.username);
      expect(result.value.equipment).toEqual([]); // honestly empty, not fabricated
    }
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("getByHandle: when search finds no userIds, returns insufficient_data rather than fabricating a player", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      mockJsonResponse({ userIds: [], muIds: [], countryIds: [], regionIds: [], partyIds: [], hasData: false })
    );

    const result = await playerRepository.getByHandle("nonexistent-user-xyz");
    expect(result.status).toBe("insufficient_data");
  });

  it("getByHandle: when search itself fails, propagates that failure rather than guessing", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue({ ok: false, status: 500, text: async () => "" });

    const result = await playerRepository.getByHandle("majima");
    expect(result.status).toBe("insufficient_data");
  });

  it("getById: rejects a malformed player response instead of mapping garbage", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockJsonResponse({ username: "x" })); // missing everything else

    const result = await playerRepository.getById("some-id");
    expect(result.status).toBe("insufficient_data");
  });
});

describe("BattleRepository", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns a mapped BattleList from the real captured example", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockJsonResponse(battleExample));
    const result = await battleRepository.getActiveBattles(2);
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.items.length).toBe((battleExample as { items: unknown[] }).items.length);
    }
  });

  it("rejects a response missing required fields rather than mapping partial garbage", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockJsonResponse({ notItems: [] }));
    // Distinct limit avoids colliding with the cache key from the previous
    // (successful) test — battle.getBattles is cached (30s TTL), and an
    // identical key would silently serve that earlier success instead of
    // exercising this test's mocked failure.
    const result = await battleRepository.getActiveBattles(97);
    expect(result.status).toBe("insufficient_data");
  });

  it("propagates a network failure honestly", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new TypeError("Failed to fetch"));
    const result = await battleRepository.getActiveBattles(98);
    expect(result.status).toBe("insufficient_data");
  });
});
