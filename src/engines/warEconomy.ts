import type { Verified } from "../domain/types";

/**
 * War Economy — cost side of participating in this war. Battle Order Paper
 * costs have a VERIFIED formula (Game Data Map §5, §6):
 *   Paper Cost = Base Cost × max(1, floor(members / 5))
 * with base costs 5/10/20 for Low/Medium/High priority. This function is
 * ready to compute a real number once live member counts are available —
 * it is not blocked on any unresolved mechanic, only on live data.
 *
 * Rewards (Cases, loot) remain entirely UNKNOWN (§10) and are not modeled
 * here at all — not even as an insufficient_data placeholder — because no
 * source confirms what fields such a reward would even have.
 */
const BASE_COST: Record<"Low" | "Medium" | "High", number> = {
  Low: 5,
  Medium: 10,
  High: 20,
};

export function computeBattleOrderPaperCost(
  priority: "Low" | "Medium" | "High",
  memberCount: Verified<number>
): Verified<number> {
  if (memberCount.status === "insufficient_data") return memberCount;
  const cost = BASE_COST[priority] * Math.max(1, Math.floor(memberCount.value / 5));
  return { status: "ok", value: cost };
}
