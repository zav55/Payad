"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, inputCls } from "@/components/ui/ScreenHeader";
import { Segmented } from "@/components/ui/Segmented";
import type { Account, AccountType } from "@/lib/types";
import { BankPicker } from "./BankPicker";

const TAGS = ["business", "recurring", "bills", "personal", "family"];

export type NewAccount = Omit<Account, "id" | "statements" | "alerts">;

export function AccountForm({ onSave, saveLabel = "Save account", initial }: { onSave: (a: NewAccount) => void; saveLabel?: string; initial?: Account }) {
  const [bankId, setBankId] = useState<string | undefined>(initial?.bankId);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [last4, setLast4] = useState(initial?.last4 ?? "");
  const [type, setType] = useState<AccountType>(initial?.type ?? "business");
  const [tags, setTags] = useState<string[]>(initial?.tags ?? ["business"]);
  const ok = bankId && title.trim() && /^\d{4}$/.test(last4);

  const toggle = (t: string) => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <div className="space-y-4">
      <Field label="Bank">
        <BankPicker value={bankId} onChange={setBankId} />
      </Field>
      <Field label="Account title (as your bank shows it)">
        <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sheikh Traders" />
      </Field>
      <Field label="Last 4 digits" hint="Only the last 4. We never need the full account number for your own accounts.">
        <input className={inputCls + " num tracking-[0.4em]"} inputMode="numeric" maxLength={4} value={last4} onChange={(e) => setLast4(e.target.value.replace(/\D/g, ""))} placeholder="4821" />
      </Field>
      <Field label="Type">
        <Segmented
          value={type}
          onChange={(v) => {
            setType(v);
            setTags(v === "business" ? ["business"] : ["personal"]);
          }}
          options={[
            { value: "business", label: "Business" },
            { value: "personal", label: "Personal" },
          ]}
        />
      </Field>
      <Field label="Tags" hint="Payad uses tags to pick the right account: business and bills from company accounts, family and friends from personal.">
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <Chip key={t} active={tags.includes(t)} onClick={() => toggle(t)}>
              {t}
            </Chip>
          ))}
        </div>
      </Field>
      <p className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-[13px] text-mute">
        <Lock size={16} className="shrink-0 text-accent" /> Payad never asks for your bank password, MPIN, OTP or card number.
      </p>
      <Button block size="lg" disabled={!ok} onClick={() => ok && onSave({ bankId: bankId!, title: title.trim(), last4, type, tags })}>
        {saveLabel}
      </Button>
    </div>
  );
}
