"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { fmtDay, fmtTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { AuditEntry } from "@/lib/types";

const TYPES: { value: AuditEntry["type"] | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "create", label: "Added" },
  { value: "edit", label: "Changed" },
  { value: "confirm", label: "Confirmations" },
  { value: "review", label: "Reviews" },
  { value: "safety", label: "Safety" },
  { value: "sign_in", label: "Sign-ins" },
];

/** The add-only audit log. Read-only here: nothing can be edited or deleted. */
export default function Activity() {
  const { state } = useStore();
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>("all");
  const list = state.audit.filter((a) => type === "all" || a.type === type);
  return (
    <Screen>
      <ScreenHeader back title="Activity log" />
      <p className="px-1 text-[13px] text-mute">Everything done in Payad. Entries can&apos;t be changed or deleted.</p>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
        {TYPES.map((t) => (
          <Chip key={t.value} active={type === t.value} onClick={() => setType(t.value)}>
            {t.label}
          </Chip>
        ))}
      </div>
      <ol className="mt-4 space-y-2">
        {list.map((a) => (
          <li key={a.id} className="rounded-row bg-surface p-3">
            <p className="text-[14px]">{a.action}</p>
            <p className="mt-1 text-[12px] text-mute">
              {a.who} · {fmtDay(a.at)} {fmtTime(a.at)}
            </p>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
