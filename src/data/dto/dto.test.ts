import { describe, it, expect } from "vitest";
import { PlayerDTOSchema } from "./player.dto";
import { BattleListDTOSchema } from "./battle.dto";
import { SearchResultDTOSchema } from "./search.dto";
import playerExample from "../__fixtures__/playerExample.json";
import battleExample from "../__fixtures__/battleExample.json";
import searchExample from "../__fixtures__/searchExample.json";

describe("PlayerDTOSchema", () => {
  it("validates the real captured user.getUserLite example", () => {
    const result = PlayerDTOSchema.safeParse(playerExample);
    expect(result.success).toBe(true);
  });

  it("rejects a response missing a required field", () => {
    const { leveling: _leveling, ...broken } = playerExample as Record<string, unknown>;
    const result = PlayerDTOSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });

  it("rejects a response with the wrong type for a required field", () => {
    const broken = { ...playerExample, username: 12345 };
    const result = PlayerDTOSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });
});

describe("BattleListDTOSchema", () => {
  it("validates the real captured battle.getBattles example (including the undocumented bounty fields via passthrough)", () => {
    const result = BattleListDTOSchema.safeParse(battleExample);
    expect(result.success).toBe(true);
  });

  it("preserves extra undocumented fields (moneyPool etc.) via passthrough rather than dropping them", () => {
    const result = BattleListDTOSchema.parse(battleExample);
    const secondItemDefender = result.items[1]?.defender as Record<string, unknown>;
    expect(secondItemDefender).toHaveProperty("moneyPool");
  });

  it("rejects a response missing required top-level items", () => {
    const result = BattleListDTOSchema.safeParse({ nextCursor: "x" });
    expect(result.success).toBe(false);
  });
});

describe("SearchResultDTOSchema", () => {
  it("validates the real captured search.searchAnything example", () => {
    const result = SearchResultDTOSchema.safeParse(searchExample);
    expect(result.success).toBe(true);
  });

  it("rejects a response with a non-array userIds", () => {
    const result = SearchResultDTOSchema.safeParse({ ...searchExample, userIds: "not-an-array" });
    expect(result.success).toBe(false);
  });
});
