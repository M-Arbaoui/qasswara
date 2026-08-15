import { describe, it, expect } from "vitest";
import { evaluate } from "./recommendationEngine";
import type { Player, RecommendationEngineInput, Objective } from "../domain/types";

/**
 * Required test coverage per the Recommendation Engine spec: insufficient
 * coins, incomplete inventory, different objectives, different bonus
 * combinations, different player levels, equal-value choices, missing data,
 * invalid data. Today's assertions focus on contract honesty — no objective
 * is READY yet — since that's the only thing that can be true right now
 * (Game Data Map §14). Rewrite the READY-path tests once real mechanics land.
 */

const basePlayer: Player = {
  handle: "test-player",
  level: 10,
  country: "Morocco",
  militaryUnit: null,
  coins: { status: "ok", value: 100 },
  skills: [],
  equipment: [],
};

function buildInput(objective: Objective, overrides: Partial<Player> = {}): RecommendationEngineInput {
  const player = { ...basePlayer, ...overrides };
  return {
    playerContext: { player },
    warContext: { war: null },
    buildContext: { equipment: player.equipment, skills: player.skills },
    economyContext: { coins: player.coins },
    objective,
  };
}

describe("RecommendationEngine — contract honesty", () => {
  it("MaxDamage/HighBonus/WarPreparation report INSUFFICIENT_DATA for the bonus-stacking gap", () => {
    for (const objective of ["MaxDamage", "HighBonus", "WarPreparation"] as const) {
      const result = evaluate(buildInput(objective));
      expect(result.status).toBe("INSUFFICIENT_DATA");
      if (result.status === "INSUFFICIENT_DATA") {
        expect(result.missing).toContain("war_bonus_stacking_rule");
      }
    }
  });

  it("Balanced reports CONFLICTING_DATA for the Armor/Dodge formula contradiction", () => {
    const result = evaluate(buildInput("Balanced"));
    expect(result.status).toBe("CONFLICTING_DATA");
    if (result.status === "CONFLICTING_DATA") {
      expect(result.conflictingSources.length).toBe(2);
    }
  });

  it("CoinEfficiency/Budget report INSUFFICIENT_DATA for missing endpoint schema", () => {
    for (const objective of ["CoinEfficiency", "Budget"] as const) {
      const result = evaluate(buildInput(objective));
      expect(result.status).toBe("INSUFFICIENT_DATA");
    }
  });

  it("insufficient coins does not change the result (never fabricates a Budget number)", () => {
    const result = evaluate(buildInput("Budget", { coins: { status: "ok", value: 0 } }));
    expect(result.status).toBe("INSUFFICIENT_DATA");
  });

  it("incomplete inventory does not change the result", () => {
    const result = evaluate(buildInput("MaxDamage", { equipment: [] }));
    expect(result.status).toBe("INSUFFICIENT_DATA");
  });

  it("different player levels do not change the result while mechanics are unverified", () => {
    const low = evaluate(buildInput("MaxDamage", { level: 1 }));
    const high = evaluate(buildInput("MaxDamage", { level: 90 }));
    expect(low).toEqual(high);
  });

  it("is reproducible for identical input", () => {
    const input = buildInput("Balanced");
    expect(evaluate(input)).toEqual(evaluate(input));
  });

  it("never returns READY for any objective today", () => {
    const objectives: Objective[] = [
      "MaxDamage", "CoinEfficiency", "Balanced", "Budget", "HighBonus", "WarPreparation",
    ];
    for (const objective of objectives) {
      expect(evaluate(buildInput(objective)).status).not.toBe("READY");
    }
  });
});
