import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "../store/appStore";
import { getDashboard, type HomeDashboard } from "../services/HomeService";
import { DecisionCard } from "../components/DecisionCard";
import { Skeleton } from "../components/Skeleton";
import { ErrorState } from "../components/ErrorState";

/**
 * Home — one screen, one question: "What matters most right now?"
 *
 * First-time users see one sentence explaining what QASWARA does, then the
 * handle input — nothing else. Returning users (handle already stored) skip
 * straight to their recommendation. No tutorial, no multi-step wizard —
 * every extra element has to earn its place, and a walkthrough doesn't.
 */
export function Home() {
  const { handle, setHandle } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["home-dashboard", handle],
    queryFn: () => getDashboard(handle as string),
    enabled: !!handle,
  });

  if (!handle) {
    return <FirstTimeOnboarding onSubmit={setHandle} />;
  }

  return (
    <div className="flex flex-col gap-24 max-w-lg">
      {isLoading ? (
        <Skeleton className="h-[220px] rounded-lg" />
      ) : (
        <Dashboard handle={handle} data={data} />
      )}
    </div>
  );
}

function Dashboard({ handle, data }: { handle: string; data: HomeDashboard | undefined }) {
  if (!data || data.status === "error") {
    return (
      <ErrorState
        message={data?.message ?? "Something went wrong loading your account."}
      />
    );
  }

  const context = `Based on ${handle}'s account`;

  if (!data.topRecommendation || data.topRecommendation.status !== "READY") {
    const result = data.topRecommendation;
    const explanation =
      result?.status === "CONFLICTING_DATA" || result?.status === "INSUFFICIENT_DATA"
        ? result.explanation
        : "Player data isn't available yet — the player endpoint schema isn't verified (Game Data Map §11).";

    return (
      <DecisionCard
        context={context}
        status="blocked"
        recommendation={{
          action: "",
          objective: "Balanced",
          expectedResult: { status: "insufficient_data", missing: ["player_data"], explanation },
          cost: { status: "insufficient_data", missing: ["player_data"], explanation },
          reason: explanation,
          tradeoffs: [],
          confidence: "Low",
        }}
      />
    );
  }

  return (
    <DecisionCard context={context} status="ready" recommendation={data.topRecommendation.recommendation} />
  );
}

function FirstTimeOnboarding({ onSubmit }: { onSubmit: (handle: string) => void }) {
  const { t } = useTranslation();
  return (
    <div className="max-w-md flex flex-col gap-24 pt-64">
      <div className="flex flex-col gap-8">
        <h1 className="text-primary font-bold text-2xl tracking-wide">QASWARA</h1>
        <p className="text-muted text-sm">
          Enter your War Era handle to get one clear recommendation for what to do next.
        </p>
      </div>
      <form
        className="flex gap-8"
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("handle") as HTMLInputElement;
          if (input.value.trim()) onSubmit(input.value.trim());
        }}
      >
        <input
          name="handle"
          autoFocus
          placeholder={t("home.enterHandle")}
          className="flex-1 bg-surface border border-white/10 rounded px-12 py-12 text-text placeholder:text-muted transition-colors focus:border-primary/50 outline-none min-h-[44px]"
        />
        <button
          type="submit"
          className="bg-primary text-background rounded px-16 py-12 font-medium transition-opacity hover:opacity-90 min-h-[44px]"
        >
          Go
        </button>
      </form>
    </div>
  );
}
