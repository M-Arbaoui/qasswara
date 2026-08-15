import { DecisionCard } from "../components/DecisionCard";

/** Build — one screen, one question: "What's my best build right now?" */
export function Build() {
  const explanation =
    "Build recommendations need verified equipment/skill mechanics and the " +
    "Armor/Dodge formula, which two sources describe inconsistently (Game Data Map §3, §13.1).";

  return (
    <div className="flex flex-col gap-24 max-w-lg">
      <DecisionCard
        context="Your current equipment and skills"
        status="blocked"
        recommendation={{
          action: "",
          objective: "Balanced",
          expectedResult: { status: "insufficient_data", missing: ["armor_dodge_formula"], explanation },
          cost: { status: "insufficient_data", missing: ["armor_dodge_formula"], explanation },
          reason: explanation,
          tradeoffs: [],
          confidence: "Low",
        }}
      />
    </div>
  );
}
