import type { Verified, EquipmentSlot, BonusEntry, EquipmentItem, SkillAllocation, War, Classification } from "./types";

/**
 * WarSession — see QASWARA_War_Module_Redesign.md for the full field-by-field
 * verification status. Every field is independently Verified<T> so the UI can
 * render whatever subset is actually known.
 */
export type DurationHours = number;

export type PillStatus = "None" | "BuffActive" | "DebuffActive";

export type BattleOrder = {
  priority: "Low" | "Medium" | "High";
  scope: "Country" | "MilitaryUnit";
};

export type EquipmentDurability = {
  slot: EquipmentSlot;
  percentRemaining: Verified<number>;
};

export type WarSession = {
  remainingWarDuration: Verified<DurationHours>;
  playerBonuses: Verified<BonusEntry[]>;
  activeCountryOrders: Verified<BattleOrder[]>;
  activeMuOrders: Verified<BattleOrder[]>;
  hqBonus: Verified<BonusEntry>;
  militaryBaseOrBunkerBonus: Verified<BonusEntry>;
  pillStatus: Verified<PillStatus>;
  buffRemaining: Verified<DurationHours>;
  debuffRemaining: Verified<DurationHours>;
  health: Verified<number>;
  hunger: Verified<number>;
  equipmentDurability: Verified<EquipmentDurability[]>;
  ammo: Verified<number>;
};

// ---- Buff Utilization (generic) ----

export type BuffUtilizationResult = {
  activeFightingTimeHours: number;
  buffUtilizationPercent: number;
  remainingBuffAfterWar: number;
  debuffOverlapWithWar: number;
  remainingDebuffAfterWar: number;
};

// ---- Pill Planner (specific application of Buff Utilization) ----

export type PillRecommendation = "Take" | "DoNotTake";

export type PillPlan = {
  utilization: BuffUtilizationResult;
  recommendation: PillRecommendation;
  reason: string;
};

// ============================================================================
// War Intelligence Layer — see QASWARA_War_Intelligence_Layer.md
//
// Extends (does not replace) the flat WarSession above. ActiveWarSession is
// the fundamental unit whenever a war is selected; WarSession's flat fields
// stay valid and are reorganized into ActiveWarContext + PillContext below,
// not duplicated with different meanings.
//
// NAMING NOTE: the design doc calls the rich, time-organized war state
// "WarContext" — but src/domain/types.ts already has a much simpler
// `WarContext = { war: War | null }` used by the Phase 1 recommendation
// engine. Renamed here to `ActiveWarContext` to avoid two same-named types
// with different shapes. The Phase 1 type is left untouched (extend, don't
// rewrite) — reconciling the two is a future decision, not this one.
// ============================================================================

/**
 * WarPhase boundaries (Opening/MidWar/Closing, split at 66%/33% of war
 * duration elapsed) are QASWARA's OWN product classification scheme, not a
 * WarEra game mechanic — there is nothing to "verify" against a game source
 * here, the same way "what counts as Rich" for wealth tier isn't a WarEra
 * concept either (Decision Intelligence Architecture doc). This is a design
 * choice, stated as one, not represented as verified game data.
 */
export type WarPhase = "Opening" | "MidWar" | "Closing";

export type ActiveWarContext = {
  war: Verified<War>;
  remainingWarDuration: Verified<DurationHours>;
  totalWarDuration: Verified<DurationHours>;
  phase: Classification<WarPhase>;
  playerBonuses: Verified<BonusEntry[]>;
  activeCountryOrders: Verified<BattleOrder[]>;
  activeMuOrders: Verified<BattleOrder[]>;
  hqBonus: Verified<BonusEntry>;
  militaryBaseOrBunkerBonus: Verified<BonusEntry>;
};

export type PillContext = {
  status: Verified<PillStatus>;
  buffRemaining: Verified<DurationHours>;
  debuffRemaining: Verified<DurationHours>;
};

export type GearContext = {
  currentEquipment: Verified<EquipmentItem[]>;
  durability: Verified<EquipmentDurability[]>;
  ammo: Verified<number>;
  cheapAlternativesAvailable: Verified<EquipmentItem[]>;
};

export type WarEconomyContext = {
  coins: Verified<number>;
  budget?: number;
  battleOrderPaperCost: Verified<number>;
  repairCostIfKnown: Verified<number>;
};

export type CommanderContext = {
  activeMuOrder: Verified<BattleOrder | null>;
  activeCountryOrder: Verified<BattleOrder | null>;
  playerMuRole: Verified<"Member" | "Officer" | "Commander" | null>;
  orderComplianceCost: Verified<number>;
};

export type ActiveWarSession = {
  playerSkills: SkillAllocation[]; // minimal player slice needed war-side; full
                                     // PlayerContext composition happens in
                                     // intelligence/warIntelligence.ts (future work)
  warContext: ActiveWarContext;
  pillContext: PillContext;
  gearContext: GearContext;
  economyContext: WarEconomyContext;
  commanderContext: CommanderContext;
};
