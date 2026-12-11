import { describe, expect, it } from "vitest";
import { pickAccount } from "@/lib/pick";
import { ACCOUNTS, RECIPIENTS } from "@/lib/sample-data";

const rec = (id: string) => RECIPIENTS.find((r) => r.id === id)!;

describe("source-account picking", () => {
  it("vendors go to a business account tagged recurring", () => {
    expect(pickAccount(rec("r1"), ACCOUNTS).account?.id).toBe("a1");
  });
  it("bills go to the business account tagged bills", () => {
    expect(pickAccount(rec("r4"), ACCOUNTS).account?.id).toBe("a5");
  });
  it("family goes to the personal account tagged family", () => {
    const p = pickAccount(rec("r7"), ACCOUNTS);
    expect(p.account?.id).toBe("a4");
    expect(p.note).toBe("Picked: Personal account (family)");
  });
  it("friends go to a personal account", () => {
    expect(pickAccount(rec("r2"), ACCOUNTS).account?.type).toBe("personal");
  });
});
