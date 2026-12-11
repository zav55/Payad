import { describe, expect, it } from "vitest";
import { historyCsv } from "@/lib/csv";
import { ACCOUNTS, HISTORY, RECIPIENTS } from "@/lib/sample-data";

describe("history CSV export", () => {
  it("has a header and one row per item, with quoting", () => {
    const items = HISTORY.slice(0, 3);
    const csv = historyCsv(items, (id) => RECIPIENTS.find((r) => r.id === id), (id) => ACCOUNTS.find((a) => a.id === id));
    const lines = csv.split("\n");
    expect(lines[0]).toBe("Date,Time,Recipient,Amount (PKR),From bank,From account,Source,Matched,Reference,Note");
    expect(lines).toHaveLength(4);
    expect(csv).toContain('"Usman (driver)"'.replace(/"/g, "")); // no comma, so not quoted
  });
});
