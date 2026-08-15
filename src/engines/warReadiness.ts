import type { WarSession } from "../domain/warSession";
import type { Verified } from "../domain/types";

/**
 * War Readiness — war-scoped view of Combat/War readiness. Blocked today on
 * two independent items: the Armor/Dodge formula contradiction (Game Data
 * Map §13.1, CONFLICTING_DATA) and equipment durability/ammo being entirely
 * unconfirmed mechanics (§11). Health/Hunger mechanics ARE verified (§4) —
 * only their live values are missing, so this function is ready to compute
 * a partial readiness picture once WarRepository/PlayerRepository stop being
 * stubs, even before Armor/Dodge is resolved.
 */
export type WarReadinessAssessment =
  | { status: "insufficient_data"; missing: string[]; explanation: string }
  | { status: "conflicting_data"; conflictingSources: string[]; explanation: string };

export function assessWarReadiness(session: WarSession): WarReadinessAssessment {
  if (session.health.status === "insufficient_data" || session.hunger.status === "insufficient_data") {
    return {
      status: "insufficient_data",
      missing: ["health", "hunger", "warera_api_endpoint_schema"],
      explanation:
        "Health/Hunger mechanics are verified, but live values require the player endpoint, which is not yet verified (Game Data Map §11).",
    };
  }

  // Even with Health/Hunger known, overall combat readiness still needs
  // Armor/Dodge resolved — surface that as the blocker rather than
  // computing a partial number that looks more complete than it is.
  return {
    status: "conflicting_data",
    conflictingSources: [
      "warera.wiki/en/combat-stats (10 HP base loss, floor of 1)",
      "warera.wiki/en/equipment/chest,pants,boots (Effective = Total / (Total + 40))",
    ],
    explanation:
      "Combat readiness depends on the Armor/Dodge formula, which two inspected sources describe inconsistently (Game Data Map §13.1).",
  };
}
