import { useTranslation } from "react-i18next";
import type { Recommendation } from "../domain/types";

export type DecisionCardStatus = "ready" | "blocked" | "positive" | "negative";

/**
 * The design foundation of QASWARA — every screen (Home, War, Build,
 * Economy) is built from this one component. Only the data changes per
 * screen, never the shape. Fixed flow, never reordered:
 *
 *   Context → Status → Main Recommendation → Expected Benefit →
 *   Primary Button → Details
 *
 * A screen shows exactly one of these. Premium-product spacing/type scale,
 * not admin-dashboard density — this card is the visual hero, nothing on
 * the page should compete with it.
 */
export function DecisionCard({
  context,
  status = "ready",
  recommendation,
  extraStats = [],
  onPrimaryAction,
}: {
  /** One short line grounding the card, e.g. "Your current war session". */
  context: string;
  status?: DecisionCardStatus;
  recommendation: Recommendation;
  /** Shown inside Details, not in the main view — keeps the card uncluttered. */
  extraStats?: { label: string; value: string }[];
  /** Optional handler for the primary button. No handler + no action text = no button rendered. */
  onPrimaryAction?: () => void;
}) {
  const { t } = useTranslation();
  const { action, expectedResult, cost, reason, tradeoffs, confidence } = recommendation;

  const statusStyles: Record<DecisionCardStatus, { label: string; className: string }> = {
    ready: { label: "Ready", className: "bg-surface-elevated text-muted" },
    blocked: { label: "Blocked", className: "bg-warning/15 text-warning" },
    positive: { label: "Recommended", className: "bg-success/15 text-success" },
    negative: { label: "Not recommended", className: "bg-danger/15 text-danger" },
  };
  const statusStyle = statusStyles[status];

  const hasBenefit = expectedResult.status === "ok" || cost.status === "ok";
  const hasDetails = reason || tradeoffs.length > 0 || extraStats.length > 0;
  const showPrimaryButton = Boolean(action) && status !== "blocked";

  return (
    <div className="bg-surface border border-white/10 rounded-lg p-24 sm:p-32 flex flex-col gap-20 transition-shadow hover:shadow-elevation">
      {/* Context */}
      <p className="text-xs text-muted tracking-wide">{context}</p>

      {/* Status */}
      <span
        className={`self-start text-xs px-8 py-4 rounded-sm font-medium ${statusStyle.className}`}
      >
        {statusStyle.label}
      </span>

      {/* Main Recommendation */}
      <h2 className="text-text font-semibold text-2xl sm:text-3xl leading-tight">
        {action || t("common.dataUnavailable")}
      </h2>

      {/* Expected Benefit */}
      {hasBenefit && (
        <div className="flex flex-wrap gap-20 text-sm">
          {expectedResult.status === "ok" && (
            <span className="text-text">{expectedResult.value}</span>
          )}
          {cost.status === "ok" && <span className="text-muted">Cost: {cost.value}</span>}
        </div>
      )}

      {/* Primary Button */}
      {showPrimaryButton && (
        <button
          onClick={onPrimaryAction}
          className="self-start bg-primary text-background rounded px-20 py-12 min-h-[44px] font-medium transition-opacity hover:opacity-90"
        >
          {action}
        </button>
      )}

      {/* Details */}
      {hasDetails && (
        <details className="text-xs text-muted border-t border-white/10 pt-16">
          <summary className="cursor-pointer text-primary select-none">Details</summary>
          <div className="mt-12 flex flex-col gap-12">
            {reason && <p>{reason}</p>}
            {extraStats.length > 0 && (
              <dl className="grid grid-cols-2 gap-8">
                {extraStats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-muted">{stat.label}</dt>
                    <dd className="text-text">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tradeoffs.length > 0 && (
              <ul className="list-disc ps-16">
                {tradeoffs.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
            <p className="text-muted/70">Confidence: {confidence}</p>
          </div>
        </details>
      )}
    </div>
  );
}
