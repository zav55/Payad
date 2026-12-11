"use client";

import { BookUser, Lock, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RecipientAvatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenHeader, SearchField } from "@/components/ui/ScreenHeader";
import { unlockHoursLeft } from "@/lib/rules";
import { bankById, CATEGORY_LABEL, NOW } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import type { RecipientCategory } from "@/lib/types";

const CATS: { value: RecipientCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "own", label: "Own accounts" },
  { value: "vendor", label: "Vendors" },
  { value: "bill", label: "Bills" },
  { value: "subscription", label: "Subscriptions" },
  { value: "family", label: "Family" },
  { value: "friend", label: "Friends" },
];

export default function Recipients() {
  const router = useRouter();
  const { state } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]["value"]>("all");
  const list = state.recipients
    .filter((r) => (cat === "all" || r.category === cat) && r.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <Screen>
      <ScreenHeader
        title="Recipients"
        large
        sub={`${state.recipients.length} people, companies and bills`}
        right={
          <IconButton label="Add recipient" onClick={() => router.push("/recipients/new")} className="!border-0 !bg-grad">
            <Plus size={20} />
          </IconButton>
        }
      />
      <SearchField className="mt-2" value={q} onChange={setQ} placeholder="Search recipients" />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
        {CATS.map((c) => (
          <Chip key={c.value} active={cat === c.value} onClick={() => setCat(c.value)}>
            {c.label}
          </Chip>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {list.map((r) => {
          const lock = unlockHoursLeft(r.createdAt, NOW);
          return (
            <button key={r.id} onClick={() => router.push(`/recipients/${r.id}`)} className="flex w-full items-center gap-3 rounded-row bg-surface p-3 text-left active:bg-surface-2">
              <RecipientAvatar r={r} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{r.name}</span>
                <span className="block truncate text-[12px] text-mute num">
                  {r.kind === "bank" ? `${bankById(r.bankId)?.name} •••• ${r.iban?.slice(-4)}` : r.kind === "bill" ? `${r.biller} · ${r.consumerNo}` : `Card · day ${r.chargeDay}`}
                </span>
              </span>
              {lock > 0 ? (
                <Chip tone="warn">
                  <Lock size={11} /> Unlocks in {lock}h
                </Chip>
              ) : (
                <Chip>{CATEGORY_LABEL[r.category]}</Chip>
              )}
            </button>
          );
        })}
        {list.length === 0 && <EmptyState icon={<BookUser size={28} />} title="No recipients here" body="Add the people, companies and bills you pay." />}
      </div>
    </Screen>
  );
}
