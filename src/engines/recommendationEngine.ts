import type {
  RecommendationEngineInput,
  RecommendationResult,
  Objective,
} from "../domain/types";

/**
 * RecommendationEngine — implements the contract from the Recommendation
 * Engine Specification follow-up. Pure, deterministic: same input always
 * produces the same RecommendationResult (AI Development Rules, rule 5).
 *
 * Every objective currently resolves to either INSUFFICIENT_DATA or
 * CONFLICTING_DATA — never READY — because no objective's required mechanics
 * are fully verified yet (Game Data Map §14). CONFLICTING_DATA is used
 * specifically where two inspected sources disagree (Armor/Dodge formula,
 * bonus-stacking rule is *unknown* rather than conflicting — that's
 * INSUFFICIENT_DATA, not CONFLICTING_DATA, since no two sources gave
 * different answers, one simply never answered).
 *
 * When real mechanics are verified, replace the relevant branch below with
 * an actual calculation — do not leave the stub branch in place once data
 * is available for that specific objective.
 */

const ARMOR_DODGE_CONFLICT: RecommendationResult = {
  status: "CONFLICTING_DATA",
  conflictingSources: [
    "warera.wiki/en/combat-stats (10 HP base loss, floor of 1)",
    "warera.wiki/en/equipment/chest,pants,boots (Effective = Total / (Total + 40))",
  ],
  explanation:
    "Two inspected sources describe Armor/Dodge with different formulas that " +
    "aren't obviously reconcilable from their text alone. See Game Data Map §13.1.",
};

const BONUS_STACKING_UNKNOWN: RecommendationResult = {
  status: "INSUFFICIENT_DATA",
  missing: ["war_bonus_stacking_rule"],
  explanation:
    "War bonus sources are individually verified, but whether they combine " +
    "additively or multiplicatively is not documented in any inspected " +
    "source. See Game Data Map §5, §14.",
};

const ENDPOINT_SCHEMA_UNKNOWN = (context: string): RecommendationResult => ({
  status: "INSUFFICIENT_DATA",
  missing: ["warera_api_endpoint_schema", context],
  explanation:
    `${context} requires live player/market data, and the WarEra API's exact ` +
    `response schema has not been verified yet. See Game Data Map §11.`,
});

export function evaluate(input: RecommendationEngineInput): RecommendationResult {
  const { objective } = input;

  switch (objective as Objective) {
    case "MaxDamage":
    case "HighBonus":
    case "WarPreparation":
      // These three all depend on the war-bonus stacking rule.
      return BONUS_STACKING_UNKNOWN;

    case "Balanced":
      // Balanced depends on both damage (bonus stacking) AND armor/dodge
      // (the conflicting formula) — surface the conflict, since resolving
      // it is the harder of the two blockers.
      return ARMOR_DODGE_CONFLICT;

    case "CoinEfficiency":
    case "Budget":
      // These depend on live market cost data, not a mechanics question.
      return ENDPOINT_SCHEMA_UNKNOWN(`${objective} calculation`);

    default:
      return {
        status: "INSUFFICIENT_DATA",
        missing: ["unknown_objective"],
        explanation: `Objective "${objective}" is not recognized.`,
      };
  }
}
