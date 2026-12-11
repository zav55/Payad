import type { Schedule } from "./types";
import { addDays, dayName, ordinal, parseDate, toIsoDate } from "./format";

function lastDayOfMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

/** The next `count` due dates on or after `fromIso` (YYYY-MM-DD). */
export function nextDates(s: Schedule, fromIso: string, count = 3): string[] {
  const out: string[] = [];
  const from = parseDate(fromIso);
  if (s.type === "once") return s.date >= fromIso ? [s.date] : [];
  if (s.type === "custom") return s.dates.filter((d) => d >= fromIso).sort().slice(0, count);
  if (s.type === "weekly") {
    let d = toIsoDate(from);
    while (parseDate(d).getDay() !== s.weekday) d = addDays(d, 1);
    for (let i = 0; i < count; i++) out.push(addDays(d, i * 7));
    return out;
  }
  // monthly
  let y = from.getFullYear();
  let m = from.getMonth();
  while (out.length < count) {
    const last = lastDayOfMonth(y, m);
    const day = s.day === "last" ? last : Math.min(s.day, last);
    const iso = toIsoDate(new Date(y, m, day));
    if (iso >= fromIso) out.push(iso);
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return out;
}

/** "Every month · 5th", "Every Friday", "Once · 16 Dec" */
export function describeSchedule(s: Schedule): string {
  switch (s.type) {
    case "once": {
      const d = parseDate(s.date);
      return `Once · ${d.getDate()} ${d.toLocaleString("en", { month: "short" })}`;
    }
    case "weekly":
      return `Every ${dayName(s.weekday)}`;
    case "monthly":
      return `Every month · ${s.day === "last" ? "last day" : ordinal(s.day)}`;
    case "custom":
      return `${s.dates.length} custom dates`;
  }
}

/** Long form for read-back cards: "Every month on the 5th". */
export function describeScheduleLong(s: Schedule): string {
  switch (s.type) {
    case "once": {
      const d = parseDate(s.date);
      return `Once on ${d.getDate()} ${d.toLocaleString("en", { month: "long" })}`;
    }
    case "weekly":
      return `Every ${dayName(s.weekday)}`;
    case "monthly":
      return s.day === "last" ? "Every month on the last day" : `Every month on the ${ordinal(s.day)}`;
    case "custom":
      return `On ${s.dates.length} dates`;
  }
}
