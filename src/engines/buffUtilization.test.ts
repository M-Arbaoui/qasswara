import { describe, it, expect } from "vitest";
import { computeBuffUtilization } from "./buffUtilization";
import type { Verified } from "../domain/types";

const ok = (value: number): Verified<number> => ({ status: "ok", value });

describe("computeBuffUtilization", () => {
  it("propagates insufficient_data from remaining war duration untouched", () => {
    const missing: Verified<number> = {
      status: "insufficient_data",
      missing: ["war_duration"],
      explanation: "not available",
    };
    const result = computeBuffUtilization(8, 15.5, missing);
    expect(result).toEqual(missing);
  });

  it("full utilization when war outlasts the buff (war >= buff duration)", () => {
    const result = computeBuffUtilization(8, 15.5, ok(10));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.activeFightingTimeHours).toBe(8);
      expect(result.value.buffUtilizationPercent).toBe(100);
      expect(result.value.remainingBuffAfterWar).toBe(0);
    }
  });

  it("partial utilization when war ends before buff expires", () => {
    const result = computeBuffUtilization(8, 15.5, ok(4));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.activeFightingTimeHours).toBe(4);
      expect(result.value.buffUtilizationPercent).toBe(50);
      expect(result.value.remainingBuffAfterWar).toBe(4);
      // war ends before debuff even starts (4 < 8) — no overlap
      expect(result.value.debuffOverlapWithWar).toBe(0);
      expect(result.value.remainingDebuffAfterWar).toBe(15.5);
    }
  });

  it("debuff overlap when war duration extends past the buff into the debuff window", () => {
    const result = computeBuffUtilization(8, 15.5, ok(12));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.activeFightingTimeHours).toBe(8);
      expect(result.value.buffUtilizationPercent).toBe(100);
      expect(result.value.debuffOverlapWithWar).toBe(4); // 12 - 8
      expect(result.value.remainingDebuffAfterWar).toBe(11.5);
    }
  });

  it("debuff overlap caps at the debuff's own duration when war outlasts buff+debuff", () => {
    const result = computeBuffUtilization(8, 15.5, ok(100));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.value.debuffOverlapWithWar).toBe(15.5);
      expect(result.value.remainingDebuffAfterWar).toBe(0);
    }
  });

  it("returns insufficient_data for a negative remaining duration", () => {
    const result = computeBuffUtilization(8, 15.5, ok(-1));
    expect(result.status).toBe("insufficient_data");
  });

  it("is reproducible for identical input", () => {
    const a = computeBuffUtilization(8, 15.5, ok(6));
    const b = computeBuffUtilization(8, 15.5, ok(6));
    expect(a).toEqual(b);
  });
});
