import type { WarPhase } from "../domain/warSession";
import type { Verified, Classification } from "../domain/types";

/**
 * War Timeline Engine (War Intelligence Layer §2, table). Pure function: same
 * input, same output. The ONLY new engine in this round with no unresolved
 * WarEra mechanic — it's blocked today purely on live duration values being
 * unavailable (WarRepository stub), never on a missing formula.
 *
 * The 66%/33% phase boundaries are QASWARA's own product classification
 * choice, not a WarEra mechanic — see the note on WarPhase in
 * src/domain/warSession.ts. That's why this can return "classified" rather
 * than being gated behind an unverified-mechanic block: there's no game rule
 * being invented here, only a UI-facing bucketing of a known number.
 */
const OPENING_THRESHOLD_PERCENT = 66;
const CLOSING_THRESHOLD_PERCENT = 33;

export function classifyWarPhase(
  remainingWarDuration: Verified<number>,
  totalWarDuration: Verified<number>
): Classification<WarPhase> {
  if (remainingWarDuration.status === "insufficient_data") {
    return remainingWarDuration;
  }
  if (totalWarDuration.status === "insufficient_data") {
    return totalWarDuration;
  }

  const total = totalWarDuration.value;
  const remaining = remainingWarDuration.value;

  if (total <= 0 || remaining < 0 || remaining > total) {
    return {
      status: "insufficient_data",
      missing: ["valid_duration_inputs"],
      explanation: `Invalid duration inputs: remaining ${remaining}h of total ${total}h.`,
    };
  }

  const percentRemaining = (remaining / total) * 100;
  const basis = [
    `remaining=${remaining}h`,
    `total=${total}h`,
    `percentRemaining=${percentRemaining.toFixed(1)}%`,
  ];

  if (percentRemaining >= OPENING_THRESHOLD_PERCENT) {
    return { status: "classified", value: "Opening", basis };
  }
  if (percentRemaining <= CLOSING_THRESHOLD_PERCENT) {
    return { status: "classified", value: "Closing", basis };
  }
  return { status: "classified", value: "MidWar", basis };
}
