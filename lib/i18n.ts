import type { Lang } from "./types";

// Key strings in Urdu. Anything missing falls back to English.
const UR: Record<string, string> = {
  Home: "ہوم",
  Inbox: "ان باکس",
  Payments: "ادائیگیاں",
  History: "ہسٹری",
  Recipients: "وصول کنندگان",
  Accounts: "اکاؤنٹس",
  Settings: "سیٹنگز",
  Agent: "ایجنٹ",
  Continue: "آگے چلیں",
  "Meet Payad.": "پے یاد سے ملیے۔",
  "Your payments, remembered.": "آپ کے payments، یاد رکھے گا۔",
  "Press and hold": "دبا کر رکھیں",
  "Good morning": "صبح بخیر",
  "Good afternoon": "سہ پہر بخیر",
  "Good evening": "شام بخیر",
  "Open Inbox": "ان باکس کھولیں",
  "New payment": "نئی ادائیگی",
  "Add recipient": "وصول کنندہ شامل کریں",
  Upcoming: "آنے والی",
  "Recent activity": "حالیہ سرگرمی",
  "See all": "سب دیکھیں",
  "I've sent it": "میں نے بھیج دیا",
  Skip: "چھوڑیں",
  Change: "تبدیل کریں",
  "Copy amount": "رقم کاپی",
  "Copy IBAN": "IBAN کاپی",
  "Copy name": "نام کاپی",
  "Copy reference": "ریفرنس کاپی",
  From: "سے",
  To: "کو",
  Save: "محفوظ کریں",
};

export function t(lang: Lang, key: string): string {
  return lang === "ur" ? UR[key] ?? key : key;
}
