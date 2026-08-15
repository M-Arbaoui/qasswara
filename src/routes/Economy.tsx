import { DecisionCard } from "../components/DecisionCard";

/** Economy — one screen, one question: "What's the best purchase right now?" */
export function Economy() {
  const explanation =
    "Purchase evaluation needs live market prices, which aren't verified yet (Game Data Map §8, §11).";

  return (
    <div className="flex flex-col gap-24 max-w-lg">
      <DecisionCard
        context="Your coins and the live market"
        status="blocked"
        recommendation={{
          action: "",
          objective: "CoinEfficiency",
          expectedResult: { status: "insufficient_data", missing: ["market_prices"], explanation },
          cost: { status: "insufficient_data", missing: ["market_prices"], explanation },
          reason: explanation,
          tradeoffs: [],
          confidence: "Low",
        }}
      />
    </div>
  );
}
