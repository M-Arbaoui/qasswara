/**
 * QASWARA domain types.
 *
 * These are QASWARA's own shapes, mapped from DTOs in src/data/dto — never a
 * mirror of the WarEra API's response shapes. A future upstream schema change
 * should only ever touch the DTO/mapper layer, never these types or anything
 * downstream of them.
 *
 * Per the AI Development Rules and Recommendation Engine spec: any value that
 * cannot be backed by verified game data must be represented as
 * `insufficient_data`, never guessed or defaulted.
 */

export type Verified<T> =
  | { status: "ok"; value: T }
  | { status: "insufficient_data"; missing: string[]; explanation: string };

/**
 * Classification<T> — distinct from Verified<T>. Verified<T> guards raw data
 * availability ("do we have this field?"). Classification<T> guards derived
 * *understanding* ("given available data, can we responsibly interpret it?").
 * A value can be fully Verified while still being insufficient_data to
 * classify, if the classification rule itself isn't defined anywhere.
 */
export type Classification<T> =
  | { status: "classified"; value: T; basis: string[] }
  | { status: "insufficient_data"; missing: string[]; explanation: string };

export type Objective =
  | "MaxDamage"
  | "CoinEfficiency"
  | "Balanced"
  | "Budget"
  | "HighBonus"
  | "WarPreparation";

export type EquipmentSlot = "weapon" | "helmet" | "chest" | "pants" | "gloves" | "boots";

export type EquipmentItem = {
  itemId: string;
  slot: EquipmentSlot;
  tier: "Basic" | "Reinforced" | "Advanced" | "Elite" | "Legendary" | "Mythic";
  /** Exact rolled stat value. Per the Game Data Map (§3), the wiki only verifies
   * tier *ranges* — the exact roll must come from the item's own API record. */
  statValue: Verified<number>;
  officialArtworkUrl: Verified<string>;
};

export type SkillId =
  | "health" | "hunger" | "attack" | "precision" | "critChance" | "critDamage"
  | "armor" | "dodge" | "energy" | "companies" | "management"
  | "entrepreneurship" | "production" | "lootChance";

export type SkillAllocation = {
  skillId: SkillId;
  level: number; // 0-10 for most skills; verified progression tables exist per skill
};

export type Player = {
  handle: string;
  level: number;
  country: string;
  militaryUnit: string | null;
  coins: Verified<number>;
  skills: SkillAllocation[];
  equipment: EquipmentItem[];
};

export type BonusSource =
  | "alliance" | "swornEnemy" | "resistance" | "coreRegionDefense"
  | "militaryBase" | "bunker" | "battleOrder" | "muHeadquarters"
  | "militaryRank" | "supplyLinePenalty";

export type BonusEntry = {
  source: BonusSource;
  value: number; // signed percentage; supplyLinePenalty is negative
};

export type War = {
  warId: string;
  attackingCountry: string;
  defendingCountry: string;
  /**
   * Per the Game Data Map (§5), whether these bonuses stack additively or
   * multiplicatively is UNKNOWN. `total` is therefore never computed by
   * QASWARA today — it is always insufficient_data until that's verified.
   */
  bonuses: {
    entries: BonusEntry[];
    total: Verified<number>;
  };
};

export type Recommendation = {
  action: string;
  objective: Objective;
  expectedResult: Verified<string>;
  cost: Verified<number>;
  reason: string;
  tradeoffs: string[];
  confidence: "High" | "Medium" | "Low";
  priority?: number;
};

/**
 * RecommendationEngine contract, per the Recommendation Engine Specification
 * follow-up. The engine is not implemented yet (see engine/objectives.ts) —
 * this is the interface it will fulfill once mechanics are verified.
 */
export type PlayerContext = { player: Player };
export type WarContext = { war: War | null };
export type BuildContext = { equipment: EquipmentItem[]; skills: SkillAllocation[] };
export type EconomyContext = { coins: Verified<number>; budget?: number };

export type RecommendationEngineInput = {
  playerContext: PlayerContext;
  warContext: WarContext;
  buildContext: BuildContext;
  economyContext: EconomyContext;
  objective: Objective;
};

export type RecommendationResult =
  | { status: "READY"; recommendation: Recommendation }
  | {
      status: "INSUFFICIENT_DATA";
      missing: string[]; // machine-readable field/mechanic identifiers
      explanation: string;
    }
  | {
      status: "CONFLICTING_DATA";
      /** e.g. two sources disagree on a formula — see Game Data Map §13 */
      conflictingSources: string[];
      explanation: string;
    };

export type PurchaseVerdict = "Buy" | "Wait" | "UpgradeSomethingElse" | "Avoid";

export type PurchaseEvaluation = {
  itemId: string;
  verdict: Verified<PurchaseVerdict>;
  cost: Verified<number>;
  expectedGain: Verified<number>;
  efficiency: Verified<number>;
  opportunityCost: Verified<string>;
};
