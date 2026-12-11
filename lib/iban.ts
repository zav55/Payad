// Pakistani IBAN checking: "PK" + 2 check digits + 4-letter bank code + 16 digits = 24 characters.
// The ISO 13616 mod-97 check catches most typos.

export type IbanCheck =
  | { ok: true; iban: string; bankCode: string }
  | { ok: false; iban: string; reason: string };

export function cleanIban(input: string): string {
  return input.replace(/[\s-]/g, "").toUpperCase();
}

function mod97(numeric: string): number {
  let rem = 0;
  for (const ch of numeric) rem = (rem * 10 + Number(ch)) % 97;
  return rem;
}

function toNumeric(s: string): string {
  return s.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
}

export function checkIban(input: string): IbanCheck {
  const iban = cleanIban(input);
  if (!iban) return { ok: false, iban, reason: "Enter the IBAN" };
  if (!iban.startsWith("PK")) return { ok: false, iban, reason: "A Pakistani IBAN starts with PK" };
  if (iban.length < 24) return { ok: false, iban, reason: `${24 - iban.length} more characters needed` };
  if (iban.length > 24) return { ok: false, iban, reason: "Too long: a Pakistani IBAN has 24 characters" };
  if (!/^PK\d{2}[A-Z]{4}\d{16}$/.test(iban))
    return { ok: false, iban, reason: "Format is PK, 2 digits, 4 letters, then 16 digits" };
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  if (mod97(toNumeric(rearranged)) !== 1)
    return { ok: false, iban, reason: "This IBAN doesn't add up. Check for a typo" };
  return { ok: true, iban, bankCode: iban.slice(4, 8) };
}

/** Build a valid PK IBAN from a bank code and 16-digit account number (used for sample data). */
export function makeIban(bankCode: string, account16: string): string {
  const base = `${bankCode}${account16}PK00`;
  const check = 98 - mod97(toNumeric(base));
  return `PK${String(check).padStart(2, "0")}${bankCode}${account16}`;
}
