import type { War, Verified } from "../../domain/types";

/**
 * WarRepository. There is no war.* endpoint in any evidence gathered so far
 * (Game Data Map §11b, QASWARA_API_Verification_Round2.md) — only
 * battle.getBattles (see BattleRepository). Converting a Battle into a War
 * is deliberately not done yet, per this phase's instruction, so this
 * repository stays a stub until either a real war.* endpoint is found or
 * the battle→war relationship is confirmed.
 */
export interface WarRepository {
  getById(warId: string): Promise<Verified<War>>;
  search(query: string): Promise<Verified<War[]>>;
}

const stubExplanation = (what: string) =>
  ({
    status: "insufficient_data" as const,
    missing: ["war_vs_battle_mapping"],
    explanation: `${what} is not implemented: no war.* endpoint exists — only battle.* (see BattleRepository), and the mapping between the two isn't confirmed.`,
  });

export const warRepository: WarRepository = {
  async getById(warId) {
    return stubExplanation(`War lookup for "${warId}"`);
  },
  async search() {
    return stubExplanation("War search");
  },
};
