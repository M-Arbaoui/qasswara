import { computeBuffUtilization } from "./buffUtilization";
import type { PillPlan } from "../domain/warSession";
import type { Verified } from "../domain/types";

/**
 * Pill duration constants — PLAYER-VERIFIED (stated directly by the project
 * owner in this conversation), not sourced from the API or wiki. See
 * QASWARA_Game_Data_Map.md's Pill entry (§9) for the full provenance note,
 * including that this supersedes an earlier unverified 16h figure from a
 * secondary source that should now be treated as stale.
 *
 * If this number is ever re-verified against an official/API source and
 * turns out different, update it here — every caller derives from this one
 * constant, so there's a single place to fix.
 */
export const PILL_BUFF_DURATION_HOURS = 8;
export const PILL_DEBUFF_DURATION_HOURS = 15.5;

/** Recommend against taking the pill if less than half its buff would land
 * within the remaining war time — War Module Redesign §3's decision rule. */
const MIN_UTILIZATION_TO_RECOMMEND_PERCENT = 50;

/**
 * Pure function: given a war's remaining duration, decides whether taking a
 * Pill now is worth it. No I/O — reproducible for identical input (AI
 * Development Rules, rule 5).
 */
export function planPill(remainingWarDurationHours: Verified<number>): Verified<PillPlan> {
  const utilizationResult = computeBuffUtilization(
    PILL_BUFF_DURATION_HOURS,
    PILL_DEBUFF_DURATION_HOURS,
    remainingWarDurationHours
  );

  if (utilizationResult.status === "insufficient_data") {
    return utilizationResult;
  }

  const utilization = utilizationResult.value;
  const shouldTake = utilization.buffUtilizationPercent >= MIN_UTILIZATION_TO_RECOMMEND_PERCENT;

  const reason = shouldTake
    ? `${utilization.buffUtilizationPercent.toFixed(0)}% of the Pill's buff would be usable ` +
      `before the war ends (${utilization.activeFightingTimeHours.toFixed(1)}h of ${PILL_BUFF_DURATION_HOURS}h). ` +
      `${utilization.remainingDebuffAfterWar.toFixed(1)}h of debuff will remain after the war ends.`
    : `Only ${utilization.buffUtilizationPercent.toFixed(0)}% of the Pill's buff would be usable ` +
      `before the war ends — most of it would be wasted, and you'd still carry ` +
      `${utilization.remainingDebuffAfterWar.toFixed(1)}h of debuff afterward for little combat benefit in this war.`;

  return {
    status: "ok",
    value: {
      utilization,
      recommendation: shouldTake ? "Take" : "DoNotTake",
      reason,
    },
  };
}
