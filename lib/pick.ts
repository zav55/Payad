import type { Account, Recipient } from "./types";

const BUSINESS_CATS = new Set(["vendor", "bill", "subscription", "own"]);

/**
 * Picks the source account by category (docs/product.md, "Picking the account"):
 * business, vendors, bills, recurring -> company account; friends and family -> personal.
 */
export function pickAccount(rec: Recipient | undefined, accounts: Account[]): { account?: Account; note: string } {
  const live = accounts.filter((a) => !a.archived);
  if (!rec) return { account: undefined, note: "" };
  const business = BUSINESS_CATS.has(rec.category);
  const want = business ? "business" : "personal";
  const tagWanted = rec.category === "bill" ? "bills" : rec.category === "family" ? "family" : business ? "recurring" : "personal";
  const pool = live.filter((a) => a.type === want);
  const account = pool.find((a) => a.tags.includes(tagWanted)) ?? pool[0] ?? live[0];
  const label = rec.category === "own" ? "own account" : rec.category;
  return { account, note: account ? `Picked: ${want === "business" ? "Business" : "Personal"} account (${label})` : "" };
}
