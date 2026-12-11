import { describe, expect, it } from "vitest";
import { intake, parseAmount, parseSchedule } from "@/lib/intake-preview";
import { ACCOUNTS, RECIPIENTS, TODAY } from "@/lib/sample-data";

describe("intake preview (stand-in until the Claude intake agent)", () => {
  it("parses amounts in lakh, hazar and figures", () => {
    expect(parseAmount("2 lakh")).toBe(200000);
    expect(parseAmount("50 hazar")).toBe(50000);
    expect(parseAmount("Rs 1,85,000")).toBe(185000);
    expect(parseAmount("every 5th")).toBeUndefined();
  });
  it("parses schedules", () => {
    expect(parseSchedule("har mahine 5 tareekh", TODAY)).toEqual({ type: "monthly", day: 5 });
    expect(parseSchedule("every 5th", TODAY)).toEqual({ type: "monthly", day: 5 });
    expect(parseSchedule("har jumma", TODAY)).toEqual({ type: "weekly", weekday: 5 });
  });
  it("asks which Ali when two match", () => {
    const r = intake("Every 5th, 2 lakh to Ali", { reminderTime: "10:00" }, RECIPIENTS, ACCOUNTS, TODAY);
    expect(r.kind).toBe("ask");
    if (r.kind === "ask") {
      expect(r.question).toBe("Which Ali?");
      expect(r.choices.map((c) => c.label)).toEqual(["Ali Raza", "Ali Khan"]);
      expect(r.draft.amount).toBe(200000);
    }
  });
  it("only ever proposes saved recipients and accounts", () => {
    const r = intake("har mahine 5 tareekh ko 2 lakh Meezan se Ali Raza", { reminderTime: "10:00" }, RECIPIENTS, ACCOUNTS, TODAY);
    expect(r.kind).toBe("proposal");
    if (r.kind === "proposal") {
      expect(r.draft.recipientId).toBe("r1");
      expect(r.draft.accountId).toBe("a1");
    }
    expect(intake("pay 5000 to Zeeshan monthly", { reminderTime: "10:00" }, RECIPIENTS, ACCOUNTS, TODAY).kind).toBe("ask");
  });
  it("routes questions about the past to history", () => {
    expect(intake("Ali Raza ko 2026 mein kitna bheja?", { reminderTime: "10:00" }, RECIPIENTS, ACCOUNTS, TODAY)).toEqual({ kind: "history", recipientIds: ["r1"], year: "2026", month: undefined });
  });
});
