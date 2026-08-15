import type { BuffUtilizationResult } from "../domain/warSession";
import type { Verified } from "../domain/types";

/**
 * Generic buff-utilization math (War Module Redesign, §2.3 / §3). Works for
 * any buff/debuff pair with known durations, not just the Pill — future
 * equipment/skill/event buffs reuse this instead of duplicating the math.
 *
 * Pure function: same inputs, same output, no I/O (AI Development Rules,
 * rule 5). Assumes the buff is taken/activated at t=0 relative to the war's
 * remaining duration — i.e. "if I take this now."
 */
export function computeBuffUtilization(
  buffDurationHours: number,
  debuffDurationHours: number,
  remainingWarDurationHours: Verified<number>
): Verified<BuffUtilizationResult> {
  if (remainingWarDurationHours.status === "insufficient_data") {
    return remainingWarDurationHours;
  }

  const R = remainingWarDurationHours.value;

  if (R < 0 || buffDurationHours <= 0) {
    return {
      status: "insufficient_data",
      missing: ["valid_duration_inputs"],
      explanation: `Invalid duration inputs: remaining war duration ${R}h, buff duration ${buffDurationHours}h.`,
    };
  }

  const activeFightingTimeHours = Math.min(R, buffDurationHours);
  const buffUtilizationPercent = (activeFightingTimeHours / buffDurationHours) * 100;
  const remainingBuffAfterWar = Math.max(0, buffDurationHours - R);
  const debuffOverlapWithWar = clamp(R - buffDurationHours, 0, debuffDurationHours);
  const remainingDebuffAfterWar = debuffDurationHours - debuffOverlapWithWar;

  return {
    status: "ok",
    value: {
      activeFightingTimeHours,
      buffUtilizationPercent,
      remainingBuffAfterWar,
      debuffOverlapWithWar,
      remainingDebuffAfterWar,
    },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
