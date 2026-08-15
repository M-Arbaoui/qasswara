import { describe, it, expect } from "vitest";
import { classifyWarPhase } from "./warTimelineEngine";
import type { Verified } from "../domain/types";

const ok = (value: number): Verified<number> => ({ status: "ok", value });
const missing: Verified<number> = {
  status: "insufficient_data",
  missing: ["war_duration"],
  explanation: "not available",
};

describe("classifyWarPhase", () => {
  it("classifies Opening when >= 66% of the war remains", () => {
    const result = classifyWarPhase(ok(20), ok(24)); // ~83%
    expect(result.status).toBe("classified");
    if (result.status === "classified") expect(result.value).toBe("Opening");
  });

  it("classifies Closing when <= 33% of the war remains", () => {
    const result = classifyWarPhase(ok(4), ok(24)); // ~17%
    expect(result.status).toBe("classified");
    if (result.status === "classified") expect(result.value).toBe("Closing");
  });

  it("classifies MidWar in between", () => {
    const result = classifyWarPhase(ok(12), ok(24)); // 50%
    expect(result.status).toBe("classified");
    if (result.status === "classified") expect(result.value).toBe("MidWar");
  });

  it("propagates insufficient_data from remaining duration", () => {
    expect(classifyWarPhase(missing, ok(24))).toEqual(missing);
  });

  it("propagates insufficient_data from total duration", () => {
    expect(classifyWarPhase(ok(12), missing)).toEqual(missing);
  });

  it("rejects invalid inputs (remaining > total) rather than fabricating a phase", () => {
    const result = classifyWarPhase(ok(30), ok(24));
    expect(result.status).toBe("insufficient_data");
  });

  it("rejects a zero or negative total duration", () => {
    expect(classifyWarPhase(ok(5), ok(0)).status).toBe("insufficient_data");
  });

  it("records its reasoning basis for every classified result", () => {
    const result = classifyWarPhase(ok(12), ok(24));
    expect(result.status).toBe("classified");
    if (result.status === "classified") {
      expect(result.basis.length).toBeGreaterThan(0);
    }
  });

  it("is reproducible for identical input", () => {
    const a = classifyWarPhase(ok(12), ok(24));
    const b = classifyWarPhase(ok(12), ok(24));
    expect(a).toEqual(b);
  });
});
