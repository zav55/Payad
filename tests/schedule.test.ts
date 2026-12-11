import { describe, expect, it } from "vitest";
import { nextDates, describeSchedule } from "@/lib/schedule";

describe("rule scheduling", () => {
  it("monthly on a date", () => {
    expect(nextDates({ type: "monthly", day: 5 }, "2026-12-11", 3)).toEqual(["2027-01-05", "2027-02-05", "2027-03-05"]);
    expect(nextDates({ type: "monthly", day: 11 }, "2026-12-11", 1)).toEqual(["2026-12-11"]);
  });
  it("monthly on day 31 clamps to short months; 'last' is the last day", () => {
    expect(nextDates({ type: "monthly", day: 31 }, "2027-02-01", 2)).toEqual(["2027-02-28", "2027-03-31"]);
    expect(nextDates({ type: "monthly", day: "last" }, "2028-02-01", 1)).toEqual(["2028-02-29"]);
  });
  it("weekly", () => {
    expect(nextDates({ type: "weekly", weekday: 5 }, "2026-12-12", 2)).toEqual(["2026-12-18", "2026-12-25"]);
  });
  it("once in the past has no next date", () => {
    expect(nextDates({ type: "once", date: "2026-12-01" }, "2026-12-11")).toEqual([]);
  });
  it("describes schedules", () => {
    expect(describeSchedule({ type: "monthly", day: 5 })).toBe("Every month · 5th");
    expect(describeSchedule({ type: "weekly", weekday: 5 })).toBe("Every Friday");
  });
});
