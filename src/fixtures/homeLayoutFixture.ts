import type { Recommendation } from "../domain/types";

// FIXTURE_ prefix is intentional — see README.md. These numbers are not real
// WarEra data; they exist only to preview the DecisionCard grid layout.
export const FIXTURE_recommendations: Recommendation[] = [
  {
    action: "Upgrade the Gloves",
    objective: "Balanced",
    expectedResult: { status: "ok", value: "Example layout value — not real" },
    cost: { status: "ok", value: 0 },
    reason: "Placeholder for layout preview only — see fixtures/README.md.",
    tradeoffs: ["This is fixture data, not a real recommendation."],
    confidence: "Low",
  },
];
