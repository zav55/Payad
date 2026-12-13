"use client";

import { CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, inputCls } from "@/components/ui/ScreenHeader";
import { Segmented } from "@/components/ui/Segmented";
import { cx } from "@/components/ui/cx";
import { groupIban } from "@/lib/format";
import { checkIban } from "@/lib/iban";
import { bankByCode, bankById, CATEGORY_LABEL } from "@/lib/sample-data";
import type { Recipient, RecipientCategory } from "@/lib/types";
import { BankPicker } from "./BankPicker";

const BILLERS = ["LESCO", "K-Electric", "IESCO", "MEPCO", "SNGPL", "SSGC", "PTCL", "Nayatel", "WASA"];
const CATS: RecipientCategory[] = ["vendor", "bill", "subscription", "own", "family", "friend"];

export type NewRecipient = Omit<Recipient, "id" | "createdAt">;

export function RecipientForm({ onSave, initial, saveLabel = "Save recipient" }: { onSave: (r: NewRecipient) => void; initial?: Recipient; saveLabel?: string }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<RecipientCategory>(initial?.category ?? "vendor");
  const [kind, setKind] = useState<Recipient["kind"]>(initial?.kind ?? "bank");
  const [bankId, setBankId] = useState<string | undefined>(initial?.bankId);
  const [iban, setIban] = useState(initial?.iban ?? "");
  const [title, setTitle] = useState(initial?.accountTitle ?? "");
  const [biller, setBiller] = useState(initial?.biller ?? "LESCO");
  const [consumer, setConsumer] = useState(initial?.consumerNo ?? "");
  const [chargeDay, setChargeDay] = useState(String(initial?.chargeDay ?? 1));

  const check = checkIban(iban);
  const codeBank = check.ok ? bankByCode(check.bankCode) : undefined;
  const mismatch = check.ok && bankId && codeBank && codeBank.id !== bankId;

  const valid =
    name.trim() &&
    ((kind === "bank" && bankId && check.ok && !mismatch && title.trim()) || (kind === "bill" && consumer.trim().length >= 5) || (kind === "card" && Number(chargeDay) >= 1 && Number(chargeDay) <= 31));

  const save = () => {
    if (!valid) return;
    const base = { name: name.trim(), category, kind };
    if (kind === "bank") onSave({ ...base, bankId, iban: check.iban, accountTitle: title.trim().toUpperCase() });
    else if (kind === "bill") onSave({ ...base, biller, consumerNo: consumer.trim() });
    else onSave({ ...base, chargeDay: Number(chargeDay) });
  };

  return (
    <div className="space-y-4">
      <Field label="Name">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Raza" />
      </Field>
      <Field label="Category">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <Chip
              key={c}
              active={category === c}
              onClick={() => {
                setCategory(c);
                if (c === "bill") setKind("bill");
                else if (c === "subscription") setKind("card");
                else setKind("bank");
              }}
            >
              {CATEGORY_LABEL[c]}
            </Chip>
          ))}
        </div>
      </Field>
      <Segmented
        value={kind}
        onChange={setKind}
        options={[
          { value: "bank", label: "Bank account" },
          { value: "bill", label: "Bill" },
          { value: "card", label: "Card subscription" },
        ]}
      />

      {kind === "bank" && (
        <>
          <Field label="Their bank">
            <BankPicker value={bankId} onChange={setBankId} />
          </Field>
          <Field
            label="IBAN"
            error={iban && !check.ok && iban.replace(/\s/g, "").length >= 24 ? (check as { reason: string }).reason : undefined}
            hint={
              check.ok ? (
                <span className="flex items-center gap-1.5 text-ok">
                  <CheckCircle2 size={14} /> Looks right{codeBank ? ` · ${codeBank.name}` : ""}
                </span>
              ) : iban ? (
                (check as { reason: string }).reason
              ) : (
                "PK + 22 characters, e.g. PK36 SCBL 0000 0011 2345 6702"
              )
            }
          >
            <input
              className={cx(inputCls, "uppercase num tracking-wide", check.ok && "border-ok/60")}
              value={groupIban(iban)}
              onChange={(e) => setIban(e.target.value.replace(/\s/g, "").toUpperCase().slice(0, 24))}
              placeholder="PK00 XXXX 0000 0000 0000 0000"
              autoCapitalize="characters"
              spellCheck={false}
            />
          </Field>
          {mismatch && (
            <p className="flex items-center gap-2 rounded-2xl bg-warn/10 px-4 py-3 text-[13px] text-warn">
              <AlertCircle size={16} /> This IBAN belongs to {codeBank?.name}, but you picked {bankById(bankId)?.name}. Pick the right bank to save.
            </p>
          )}
          <Field label="Account title (as their bank shows it)">
            <input className={inputCls + " uppercase"} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ALI RAZA" />
          </Field>
        </>
      )}

      {kind === "bill" && (
        <>
          <Field label="Biller">
            <div className="flex flex-wrap gap-2">
              {BILLERS.map((b) => (
                <Chip key={b} active={biller === b} onClick={() => setBiller(b)}>
                  {b}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="Consumer / reference number">
            <input className={inputCls + " num"} value={consumer} onChange={(e) => setConsumer(e.target.value)} placeholder="04 11234 5678900" />
          </Field>
        </>
      )}

      {kind === "card" && (
        <Field label="Charged on day" hint="We remind you before the card is charged.">
          <input className={inputCls + " num"} inputMode="numeric" value={chargeDay} onChange={(e) => setChargeDay(e.target.value.replace(/\D/g, "").slice(0, 2))} />
        </Field>
      )}

      <p className="flex items-start gap-2 rounded-2xl bg-surface px-4 py-3 text-[13px] text-mute">
        <Lock size={16} className="mt-0.5 shrink-0 text-accent" /> New recipients are locked for 24 hours before any payment to them, and we email you when one is added. This protects you if someone gets into your phone.
      </p>
      <Button block size="lg" disabled={!valid} onClick={save}>
        {saveLabel}
      </Button>
    </div>
  );
}
