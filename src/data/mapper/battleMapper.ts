import type { BattleListDTO, BattleItemDTO } from "../dto/battle.dto";
import type { Battle, BattleList, BattleCombatantSummary } from "../../domain/battle";

/**
 * Maps a validated BattleListDTO to the minimal domain Battle type.
 * Only the formally-documented, typed fields from the DTO are mapped —
 * currentRound and its nested combat-log detail are NOT mapped here (they
 * were left as z.unknown() in the DTO schema itself, since the source's own
 * documentation doesn't formally enumerate their shape). This is
 * intentional per the "unknown fields remain unknown" instruction, not an
 * oversight.
 */
function mapCombatant(dto: BattleItemDTO["defender"]): BattleCombatantSummary {
  return {
    region: dto.region,
    country: dto.country,
    wonRoundsCount: dto.wonRoundsCount,
    damages: dto.damages,
    hitCount: dto.hitCount,
  };
}

function mapBattleItem(dto: BattleItemDTO): Battle {
  return {
    id: dto._id,
    warId: dto.war,
    type: dto.type,
    isActive: dto.isActive,
    roundsToWin: dto.roundsToWin,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    defender: mapCombatant(dto.defender),
    attacker: mapCombatant(dto.attacker),
  };
}

export function mapBattleListDTO(dto: BattleListDTO): BattleList {
  return {
    items: dto.items.map(mapBattleItem),
    nextCursor: dto.nextCursor
      ? { status: "ok", value: dto.nextCursor }
      : {
          status: "insufficient_data",
          missing: ["nextCursor"],
          explanation: "No cursor returned — likely the last page, or pagination isn't supported here.",
        },
  };
}
