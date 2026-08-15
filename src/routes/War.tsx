import { useState } from "react";
import { DecisionCard, type DecisionCardStatus } from "../components/DecisionCard";
import { planPill } from "../engines/pillPlanner";
import type { Verified } from "../domain/types";
import type { PillPlan } from "../domain/warSession";

/**
 * War — one screen, one question: "Should I take the Pill?"
 * Remaining war duration is entered manually — the war endpoint isn't
 * verified yet (Game Data Map §11), so this is honest input, not fabricated
 * live data.
 */
export function War() {
  const [remainingHours, setRemainingHours] = useState(6);

  const input: Verified<number> = { status: "ok", value: remainingHours };
  const result = planPill(input);

  return (
    <div className="flex flex-col gap-24 max-w-lg">

      <label className="flex flex-col gap-8 text-sm">
        <span className="text-muted">Remaining war duration (hours)</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={0.5}
          value={remainingHours}
          onChange={(e) => setRemainingHours(Math.max(0, Number(e.target.value)))}
          className="bg-surface border border-white/10 rounded px-12 py-12 text-text w-[140px] min-h-[44px] transition-colors focus:border-primary/50 outline-none"
        />
        <span className="text-xs text-muted">
          Enter this manually for now — live war duration isn't available yet.
        </span>
      </label>

      <PillDecisionCard result={result} remainingHours={remainingHours} />
    </div>
  );
}

function PillDecisionCard({
  result,
  remainingHours,
}: {
  result: Verified<PillPlan>;
  remainingHours: number;
}) {
  const context = `Your current war session · ${remainingHours.toFixed(1)}h remaining`;

  if (result.status === "insufficient_data") {
    return (
      <DecisionCard
        context={context}
        status="blocked"
        recommendation={{
          action: "",
          objective: "WarPreparation",
          expectedResult: result,
          cost: result,
          reason: result.explanation,
          tradeoffs: [],
          confidence: "Low",
        }}
      />
    );
  }

  const { recommendation, utilization, reason } = result.value;
  const isTake = recommendation === "Take";
  const status: DecisionCardStatus = isTake ? "positive" : "negative";

  return (
    <DecisionCard
      key={isTake ? "take" : "do-not-take"}
      context={context}
      status={status}
      recommendation={{
        action: isTake ? "Take the Pill" : "Don't take the Pill",
        objective: "WarPreparation",
        expectedResult: isTake
          ? { status: "ok", value: "+80% damage while buffed" }
          : { status: "ok", value: "N/A — not recommended" },
        cost: {
          status: "insufficient_data",
          missing: ["pill_market_price"],
          explanation: "Pill's coin cost isn't verified — no source documents fixed item prices.",
        },
        reason,
        tradeoffs: [
          `Buff utilization: ${utilization.buffUtilizationPercent.toFixed(0)}%`,
          `Active fighting time: ${utilization.activeFightingTimeHours.toFixed(1)}h of 8h`,
          `Debuff overlapping the war: ${utilization.debuffOverlapWithWar.toFixed(1)}h`,
        ],
        confidence: "High",
      }}
      extraStats={[
        { label: "Remaining War", value: `${remainingHours.toFixed(1)}h` },
        { label: "Remaining Buff after war", value: `${utilization.remainingBuffAfterWar.toFixed(1)}h` },
        { label: "Remaining Debuff after war", value: `${utilization.remainingDebuffAfterWar.toFixed(1)}h` },
      ]}
    />
  );
}
