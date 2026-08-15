import { describe, it, expect } from "vitest";
import { planPill } from "./pillPlanner";
import type { Verified } from "../domain/types";

const ok = (value: number): Verified<number> => ({ status: "ok", value });

describe("planPill", () => {
  it("recommends taking the pill when war duration comfortably covers the buff", () => {
    const result = planPill(ok(8));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.recommendation).toBe("Take");
      expect(result.value.utilization.buffUtilizationPercent).toBe(100);
    }
  });

  it("recommends against taking the pill when most of the buff would be wasted (< 50% utilization)", () => {
    const result = planPill(ok(2)); // 2/8 = 25%
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.recommendation).toBe("DoNotTake");
      expect(result.value.utilization.buffUtilizationPercent).toBe(25);
      expect(result.value.reason).toMatch(/wasted/i);
    }
  });

  it("sits exactly at the 50% boundary as a recommendation to take", () => {
    const result = planPill(ok(4)); // 4/8 = exactly 50%
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.recommendation).toBe("Take");
    }
  });

  it("propagates insufficient_data when war duration is unknown (live data not available)", () => {
    const missing: Verified<number> = {
      status: "insufficient_data",
      missing: ["warera_api_endpoint_schema"],
      explanation: "War duration endpoint not verified",
    };
    const result = planPill(missing);
    expect(result).toEqual(missing);
  });

  it("never fabricates a recommendation when duration is invalid", () => {
    const result = planPill(ok(-5));
    expect(result.status).toBe("insufficient_data");
  });

  it("is reproducible for identical input", () => {
    const a = planPill(ok(6));
    const b = planPill(ok(6));
    expect(a).toEqual(b);
  });

  it("reason text always mentions the debuff remaining after war, for transparency", () => {
    const result = planPill(ok(10));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.reason.toLowerCase()).toContain("debuff");
    }
  });
});
