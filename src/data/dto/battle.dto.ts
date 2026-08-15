import { z } from "zod";

/**
 * battle.getBattles response schema — built from
 * docs/api-samples/battle.getBattles.spec.json (source:
 * majimawrks/warera-api-docs, commit 2074c36).
 *
 * IMPORTANT ASYMMETRY, found while building this: the source's own
 * documented "Output" field list is narrower than its own example. The
 * example's second battle item has `defender.moneyPool`,
 * `defender.moneyPer1kDamages`, `defender.bountyEffectiveAt` — none of
 * which appear in the formal field catalogue. And `currentRound.attacker` /
 * `currentRound.defender` / `currentRound.live` are documented only as
 * "object", with their real internal structure (damages, points, lastHits,
 * weapon/equipment detail) visible only in the example, never formally
 * enumerated.
 *
 * Per the instruction "only for fields that are actually verified — unknown
 * fields remain unknown": this schema types exactly what's in the formal
 * Output list, and uses `.passthrough()` / `z.unknown()` for everything
 * else. Passthrough lets genuinely-present extra fields (like moneyPool)
 * flow through without us claiming to understand their type — that's
 * different from inventing a type for them.
 */

const combatantSummarySchema = z
  .object({
    region: z.string(),
    country: z.string(),
    wonRoundsCount: z.number(),
    countryOrders: z.array(z.unknown()),
    muOrders: z.array(z.unknown()),
    damages: z.number(),
    hitCount: z.number(),
  })
  .passthrough(); // real example has extra bounty fields not in the formal Output list

const battleItemSchema = z
  .object({
    defender: combatantSummarySchema,
    attacker: combatantSummarySchema,
    stats: z.object({ hitCount: z.number() }),
    _id: z.string(),
    war: z.string(),
    type: z.string(),
    rounds: z.array(z.string()),
    roundsHistory: z.array(z.unknown()),
    isActive: z.boolean(),
    roundsToWin: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
    __v: z.number(),
    // Documented only as "object" in the source — internal shape not
    // formally enumerated, so left as unknown rather than typed from the
    // example alone.
    currentRound: z
      .object({
        attacker: z.unknown(),
        defender: z.unknown(),
        live: z.unknown(),
        _id: z.string(),
        battle: z.string(),
        number: z.number(),
        isActive: z.boolean(),
        createdAt: z.string(),
        updatedAt: z.string(),
        __v: z.number(),
      })
      .passthrough(),
  })
  .passthrough();

export const BattleListDTOSchema = z.object({
  items: z.array(battleItemSchema),
  nextCursor: z.string().optional(),
});

export type BattleListDTO = z.infer<typeof BattleListDTOSchema>;
export type BattleItemDTO = z.infer<typeof battleItemSchema>;
