import { describe, expect, it } from "vitest";
import { needsReview } from "@/lib/rules";

describe("high-value gate", () => {
  it("only amounts over the threshold need review", () => {
    expect(needsReview(100000, 100000)).toBe(false);
    expect(needsReview(100001, 100000)).toBe(true);
    expect(needsReview(50000, 40000)).toBe(true);
  });
});

import { unlockHoursLeft } from "@/lib/rules";
describe("new recipient lock", () => {
  it("counts down 24 hours", () => {
    expect(unlockHoursLeft("2026-12-11T00:12:00", "2026-12-11T10:12:00")).toBe(14);
    expect(unlockHoursLeft("2026-12-08T00:00:00", "2026-12-11T10:12:00")).toBe(0);
    expect(unlockHoursLeft("2026-12-13T09:00:00", "2026-12-11T10:12:00")).toBe(24);
  });
});
