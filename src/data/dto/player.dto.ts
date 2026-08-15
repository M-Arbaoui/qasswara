import { z } from "zod";

/**
 * user.getUserLite response schema — built directly from the real captured
 * example in docs/api-samples/user.getUserLite.spec.json (source:
 * majimawrks/warera-api-docs, commit 2074c36 — see PROVENANCE.md and
 * QASWARA_API_Verification_Round2.md for why this is treated as a genuine
 * capture, not an inferred schema).
 *
 * The per-skill shape is genuinely heterogeneous in the real example (e.g.
 * `attack.weapon` is a number, `energy.weapon` is `string | null`; `armor`
 * and `dodge` have `value: null` with the real value living in `equipment`
 * instead). This schema models that variability with unions rather than
 * flattening it into a single invented "clean" shape — the messiness is
 * evidence, not a bug to paper over.
 */

// Shared shape for skills that regenerate on a timed bar (energy, health,
// hunger, entrepreneurship, production).
const barSkillSchema = z.object({
  level: z.number(),
  value: z.union([z.number(), z.string(), z.null()]),
  weapon: z.union([z.number(), z.string(), z.null()]),
  equipment: z.union([z.number(), z.string(), z.null()]),
  overflow: z.union([z.number(), z.string(), z.null()]),
  limited: z.union([z.number(), z.string(), z.null()]),
  total: z.number(),
  totalAfterSoftCap: z.union([z.number(), z.string(), z.null()]),
  currentBarValue: z.number(),
  hourlyBarRegen: z.number(),
});

// Shared shape for skills with no regen bar (companies, precision,
// lootChance, management, criticalChance, criticalDamages, armor, dodge).
const flatSkillSchema = z.object({
  level: z.number(),
  value: z.union([z.number(), z.string(), z.null()]),
  weapon: z.union([z.number(), z.string(), z.null()]),
  equipment: z.union([z.number(), z.string(), z.null()]),
  overflow: z.union([z.number(), z.string(), z.null()]),
  limited: z.union([z.number(), z.string(), z.null()]),
  total: z.number(),
  totalAfterSoftCap: z.union([z.number(), z.string(), z.null()]),
});

// attack has its own distinct shape — no bar fields, but percent modifiers
// not present on any other skill.
const attackSkillSchema = z.object({
  level: z.number(),
  ammoPercent: z.number(),
  buffsPercent: z.number(),
  debuffsPercent: z.number(),
  militaryRankPercent: z.number(),
  value: z.union([z.number(), z.string(), z.null()]),
  weapon: z.union([z.number(), z.string(), z.null()]),
  equipment: z.union([z.number(), z.string(), z.null()]),
  overflow: z.union([z.number(), z.string(), z.null()]),
  limited: z.union([z.number(), z.string(), z.null()]),
  total: z.number(),
  totalAfterSoftCap: z.union([z.number(), z.string(), z.null()]),
});

const rankingEntrySchema = z.object({
  value: z.number(),
  rank: z.number(),
  tier: z.string(),
});

export const PlayerDTOSchema = z.object({
  dates: z.object({
    lastConnectionAt: z.string(),
    lastNotificationsCheckAt: z.string(),
    lastCountryMessageCheckAt: z.string(),
    lastGlobalMessageCheckAt: z.string(),
    lastEventsCheckAt: z.string(),
    lastWorkOfferApplications: z.array(z.string()),
    lastHiresAt: z.array(z.string()),
    lastWorkAt: z.string(),
    lastCompanyJoinedAt: z.string(),
    lastDailyRewardClaimedAt: z.string(),
  }),
  leveling: z.object({
    level: z.number(),
    totalXp: z.number(),
    dailyXpLeft: z.number(),
    availableSkillPoints: z.number(),
    spentSkillPoints: z.number(),
    totalSkillPoints: z.number(),
    freeReset: z.number(),
  }),
  _id: z.string(),
  username: z.string(),
  country: z.string(),
  isActive: z.boolean(),
  skills: z.object({
    energy: barSkillSchema,
    health: barSkillSchema,
    hunger: barSkillSchema,
    attack: attackSkillSchema,
    companies: flatSkillSchema,
    entrepreneurship: barSkillSchema,
    production: barSkillSchema,
    criticalChance: flatSkillSchema,
    criticalDamages: flatSkillSchema,
    armor: flatSkillSchema,
    precision: flatSkillSchema,
    dodge: flatSkillSchema,
    lootChance: flatSkillSchema,
    management: flatSkillSchema,
  }),
  militaryRank: z.number(),
  createdAt: z.string(),
  stats: z.object({
    damagesCount: z.number(),
  }),
  rankings: z.object({
    userDamages: rankingEntrySchema,
    weeklyUserDamages: rankingEntrySchema,
    userWealth: rankingEntrySchema,
    userLevel: rankingEntrySchema,
    userReferrals: rankingEntrySchema,
    userCasesOpened: rankingEntrySchema,
  }),
});

export type PlayerDTO = z.infer<typeof PlayerDTOSchema>;
