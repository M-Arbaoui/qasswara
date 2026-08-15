import type { Verified } from "./types";

/**
 * Battle — a minimal domain type for verified battle.getBattles fields only.
 * Deliberately NOT called War and NOT merged into the existing War type:
 * per this phase's instruction, converting a Battle into a War is not yet
 * done (no evidence yet that they're the same thing — see Game Data Map
 * §11b and QASWARA_API_Verification_Round2.md).
 */
export type BattleCombatantSummary = {
  region: string;
  country: string;
  wonRoundsCount: number;
  damages: number;
  hitCount: number;
};

export type Battle = {
  id: string;
  warId: string;
  type: string;
  isActive: boolean;
  roundsToWin: number;
  createdAt: string;
  updatedAt: string;
  defender: BattleCombatantSummary;
  attacker: BattleCombatantSummary;
};

export type BattleList = {
  items: Battle[];
  nextCursor: Verified<string>;
};
