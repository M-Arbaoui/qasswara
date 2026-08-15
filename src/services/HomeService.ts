import { playerRepository } from "../data/repositories/PlayerRepository";
import { evaluate } from "../engines/recommendationEngine";
import type { Player, RecommendationResult, Verified } from "../domain/types";

/**
 * Application Service for the Home screen. Composes one repository call +
 * the recommendation engine and returns exactly what the Home component
 * needs. Any unexpected failure (network error, thrown exception) is caught
 * here and converted to a human-readable message — the component never sees
 * a raw error, stack trace, or rejected promise (Technical Architecture
 * spec, section 9). This is distinct from `insufficient_data`: that means
 * "we don't have verified data for this yet" (expected, honest); an error
 * means "something actually broke while trying to find out."
 */
export type HomeDashboard =
  | { status: "ok"; player: Verified<Player>; topRecommendation: RecommendationResult | null }
  | { status: "error"; message: string };

export async function getDashboard(handle: string): Promise<HomeDashboard> {
  try {
    const player = await playerRepository.getByHandle(handle);

    if (player.status === "insufficient_data") {
      return { status: "ok", player, topRecommendation: null };
    }

    const topRecommendation = evaluate({
      playerContext: { player: player.value },
      warContext: { war: null },
      buildContext: { equipment: player.value.equipment, skills: player.value.skills },
      economyContext: { coins: player.value.coins },
      objective: "Balanced",
    });

    return { status: "ok", player, topRecommendation };
  } catch {
    // Never expose the raw error — a human-readable message only, per the
    // Technical Architecture spec's error-handling rule.
    return {
      status: "error",
      message: "We couldn't load your account right now. Please try again in a moment.",
    };
  }
}
