// Rupee formatting with Pakistani grouping (lakh / crore) and amounts in words.

/** 200000 -> "2,00,000" */
export function groupPK(n: number): string {
  const neg = n < 0;
  const s = Math.round(Math.abs(n)).toString();
  if (s.length <= 3) return (neg ? "-" : "") + s;
  const last3 = s.slice(-3);
  let rest = s.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return (neg ? "-" : "") + parts.join(",") + "," + last3;
}

/** 200000 -> "Rs 2,00,000" */
export function rs(n: number): string {
  return `Rs ${groupPK(n)}`;
}

/** Short form for tight spaces: 200000 -> "Rs 2 lakh", 25000 -> "Rs 25,000". */
export function rsShort(n: number): string {
  if (n >= 1_00_00_000) return `Rs ${trim(n / 1_00_00_000)} crore`;
  if (n >= 1_00_000) return `Rs ${trim(n / 1_00_000)} lakh`;
  return rs(n);
}

function trim(x: number): string {
  return (Math.round(x * 100) / 100).toString();
}

const ONES = [
  "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function under100En(n: number): string {
  if (n < 20) return ONES[n] ?? "";
  const t = TENS[Math.floor(n / 10)] ?? "";
  const o = n % 10;
  return o ? `${t}-${ONES[o]}` : t;
}

function under1000En(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(`${ONES[h]} hundred`);
  if (r) parts.push(under100En(r));
  return parts.join(" ");
}

/** South Asian scale: crore, lakh, thousand, hundred. */
function splitScale(n: number) {
  const arab = Math.floor(n / 1_00_00_00_000);
  n %= 1_00_00_00_000;
  const crore = Math.floor(n / 1_00_00_000);
  n %= 1_00_00_000;
  const lakh = Math.floor(n / 1_00_000);
  n %= 1_00_000;
  const thousand = Math.floor(n / 1000);
  const rest = n % 1000;
  return { arab, crore, lakh, thousand, rest };
}

/** 200000 -> "Two lakh rupees only" */
export function wordsEn(amount: number): string {
  const n = Math.floor(Math.abs(amount));
  if (n === 0) return "Zero rupees";
  const { arab, crore, lakh, thousand, rest } = splitScale(n);
  const parts: string[] = [];
  if (arab) parts.push(`${under1000En(arab)} arab`);
  if (crore) parts.push(`${under100En(crore)} crore`);
  if (lakh) parts.push(`${under100En(lakh)} lakh`);
  if (thousand) parts.push(`${under100En(thousand)} thousand`);
  if (rest) parts.push(under1000En(rest));
  const s = parts.join(" ") + (n === 1 ? " rupee only" : " rupees only");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Urdu numbers 1..99 are irregular, so they are listed in full.
export const URDU_1_99 = [
  "ایک", "دو", "تین", "چار", "پانچ", "چھ", "سات", "آٹھ", "نو", "دس",
  "گیارہ", "بارہ", "تیرہ", "چودہ", "پندرہ", "سولہ", "سترہ", "اٹھارہ", "انیس", "بیس",
  "اکیس", "بائیس", "تئیس", "چوبیس", "پچیس", "چھبیس", "ستائیس", "اٹھائیس", "انتیس", "تیس",
  "اکتیس", "بتیس", "تینتیس", "چونتیس", "پینتیس", "چھتیس", "سینتیس", "اڑتیس", "انتالیس", "چالیس",
  "اکتالیس", "بیالیس", "تینتالیس", "چوالیس", "پینتالیس", "چھیالیس", "سینتالیس", "اڑتالیس", "انچاس", "پچاس",
  "اکاون", "باون", "ترپن", "چون", "پچپن", "چھپن", "ستاون", "اٹھاون", "انسٹھ", "ساٹھ",
  "اکسٹھ", "باسٹھ", "تریسٹھ", "چونسٹھ", "پینسٹھ", "چھیاسٹھ", "سڑسٹھ", "اڑسٹھ", "انہتر", "ستر",
  "اکہتر", "بہتر", "تہتر", "چوہتر", "پچہتر", "چھہتر", "ستتر", "اٹھہتر", "اناسی", "اسی",
  "اکیاسی", "بیاسی", "تراسی", "چوراسی", "پچاسی", "چھیاسی", "ستاسی", "اٹھاسی", "نواسی", "نوے",
  "اکانوے", "بانوے", "ترانوے", "چورانوے", "پچانوے", "چھیانوے", "ستانوے", "اٹھانوے", "ننانوے",
];

function under100Ur(n: number): string {
  return n > 0 ? URDU_1_99[n - 1] ?? "" : "";
}

function under1000Ur(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(`${under100Ur(h)} سو`);
  if (r) parts.push(under100Ur(r));
  return parts.join(" ");
}

/** 200000 -> "دو لاکھ روپے" */
export function wordsUr(amount: number): string {
  const n = Math.floor(Math.abs(amount));
  if (n === 0) return "صفر روپے";
  const { arab, crore, lakh, thousand, rest } = splitScale(n);
  const parts: string[] = [];
  if (arab) parts.push(`${under1000Ur(arab)} ارب`);
  if (crore) parts.push(`${under100Ur(crore)} کروڑ`);
  if (lakh) parts.push(`${under100Ur(lakh)} لاکھ`);
  if (thousand) parts.push(`${under100Ur(thousand)} ہزار`);
  if (rest) parts.push(under1000Ur(rest));
  return parts.join(" ") + " روپے";
}

/** "PK36SCBL0000001123456702" -> "PK36 SCBL 0000 0011 2345 6702" */
export function groupIban(iban: string): string {
  return iban.replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim();
}

export function initials(name: string): string {
  const parts = name.replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

// ---------- dates ----------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const monthName = (m: number) => MONTHS_LONG[m] ?? "";
export const dayName = (d: number) => DAYS_LONG[d] ?? "";

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]!);
}

export function parseDate(iso: string): Date {
  return new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
}

/** "Fri 5 Dec" */
export function fmtDay(iso: string): string {
  const d = parseDate(iso);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** "5 Dec 2026" */
export function fmtDate(iso: string): string {
  const d = parseDate(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "10:02 am" */
export function fmtTime(isoOrHHMM: string): string {
  let h: number;
  let m: number;
  if (/^\d{2}:\d{2}$/.test(isoOrHHMM)) {
    [h, m] = isoOrHHMM.split(":").map(Number) as [number, number];
  } else {
    const d = parseDate(isoOrHHMM);
    h = d.getHours();
    m = d.getMinutes();
  }
  const ap = h >= 12 ? "pm" : "am";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${m.toString().padStart(2, "0")} ${ap}`;
}

/** "Thursday, 11 December 2026" */
export function fmtLong(d: Date): string {
  return `${DAYS_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** Islamic (Umm al-Qura) date, e.g. "20 Jumada II 1448". Falls back to empty string. */
export function islamicDate(d: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    return `${get("day")} ${get("month")} ${get("year")}`.trim();
  } catch {
    return "";
  }
}

export function addDays(iso: string, n: number): string {
  const d = parseDate(iso);
  d.setDate(d.getDate() + n);
  return toIsoDate(d);
}

export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysBetween(aIso: string, bIso: string): number {
  const a = parseDate(aIso.slice(0, 10)).getTime();
  const b = parseDate(bIso.slice(0, 10)).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** "8 months ago", "3 days ago", "today" */
export function ago(fromIso: string, nowIso: string): string {
  const days = daysBetween(fromIso, nowIso);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.round(days / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}
