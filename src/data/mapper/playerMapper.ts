import type { PlayerDTO } from "../dto/player.dto";
import type { Player, SkillAllocation, SkillId } from "../../domain/types";

/**
 * Maps a validated PlayerDTO to the existing domain Player type.
 *
 * Only fields that genuinely exist in the real captured response are
 * populated. Fields the domain type expects but this endpoint doesn't
 * return (coins, militaryUnit, equipment) are left honestly empty/unknown
 * — never fabricated to fill the shape:
 *
 * - `militaryUnit`: not present anywhere in user.getUserLite's captured
 *   response → null.
 * - `coins`: not present either → insufficient_data, not zero.
 * - `equipment`: this endpoint doesn't return equipment (that's the
 *   unverified inventory.fetchCurrentEquipment endpoint, explicitly out of
 *   scope this phase) → empty array, not fabricated items.
 * - `skills`: mapped for real, using each skill's `level` field — this data
 *   genuinely exists in the response.
 */
const SKILL_KEY_MAP: Record<keyof PlayerDTO["skills"], SkillId> = {
  energy: "energy",
  health: "health",
  hunger: "hunger",
  attack: "attack",
  companies: "companies",
  entrepreneurship: "entrepreneurship",
  production: "production",
  criticalChance: "critChance",
  criticalDamages: "critDamage",
  armor: "armor",
  precision: "precision",
  dodge: "dodge",
  lootChance: "lootChance",
  management: "management",
};

export function mapPlayerDTO(dto: PlayerDTO): Player {
  const skills: SkillAllocation[] = (
    Object.entries(dto.skills) as [keyof PlayerDTO["skills"], PlayerDTO["skills"][keyof PlayerDTO["skills"]]][]
  ).map(([key, value]) => ({
    skillId: SKILL_KEY_MAP[key],
    level: value.level,
  }));

  return {
    handle: dto.username,
    level: dto.leveling.level,
    country: dto.country,
    militaryUnit: null, // not present in this endpoint's response
    coins: {
      status: "insufficient_data",
      missing: ["coins"],
      explanation: "user.getUserLite does not return a coin balance.",
    },
    skills,
    equipment: [], // not present in this endpoint's response — see inventory note above
  };
}
