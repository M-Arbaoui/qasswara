import { planPill } from "./pillPlanner";
import { assessWarReadiness } from "./warReadiness";
import type { WarSession } from "../domain/warSession";
import type { PillPlan } from "../domain/warSession";
import type { Verified } from "../domain/types";

/**
 * Opportunity Window — "attack now vs wait", composing Buff Utilization
 * (ready) and War Readiness (blocked). Per the War Module Redesign §2.6: a
 * blocked composite answer must never hide a sub-answer that isn't blocked —
 * so this always returns the Pill Plan alongside the overall status, even
 * when the overall recommendation can't be made yet.
 */
export type OpportunityWindowResult = {
  pillPlan: Verified<PillPlan>;
  overallRecommendation:
    | { status: "insufficient_data"; explanation: string }
    | { status: "conflicting_data"; explanation: string };
};

export function assessOpportunityWindow(session: WarSession): OpportunityWindowResult {
  const pillPlan = planPill(session.remainingWarDuration);
  const readiness = assessWarReadiness(session);

  return {
    pillPlan,
    overallRecommendation:
      readiness.status === "conflicting_data"
        ? { status: "conflicting_data", explanation: readiness.explanation }
        : { status: "insufficient_data", explanation: readiness.explanation },
  };
}
