"use client";

import { Lock, Pencil, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { RecipientForm } from "@/components/forms/RecipientForm";
import { RecipientAvatar } from "@/components/ui/Avatar";
import { ActivityRow } from "@/components/ui/ActivityRow";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CopyButton } from "@/components/ui/CopyButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Group, Row } from "@/components/ui/Row";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { ago, fmtDate, groupIban, rs } from "@/lib/format";
import { unlockHoursLeft } from "@/lib/rules";
import { describeSchedule } from "@/lib/schedule";
import { bankById, CATEGORY_LABEL, NOW, TODAY } from "@/lib/sample-data";
import { useStore } from "@/lib/store";

export default function RecipientDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, recipient, account, actions, requestReauth } = useStore();
  const [del, setDel] = useState(false);
  const [edit, setEdit] = useState(false);
  const r = recipient(id);
  if (!r)
    return (
      <Screen>
        <ScreenHeader back title="Recipient" />
        <EmptyState title="Recipient not found" />
      </Screen>
    );

  const hist = state.history.filter((h) => h.recipientId === r.id);
  const month = hist.filter((h) => h.at.startsWith(TODAY.slice(0, 7))).reduce((s, h) => s + h.amount, 0);
  const year = hist.filter((h) => h.at.startsWith(TODAY.slice(0, 4))).reduce((s, h) => s + h.amount, 0);
  const rules = state.rules.filter((x) => x.recipientId === r.id);
  const activeRules = rules.filter((x) => x.status === "active");
  const lock = unlockHoursLeft(r.createdAt, NOW);

  return (
    <Screen>
      <ScreenHeader
        back
        title=""
        right={
          <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => setEdit(true)}>
            Edit
          </Button>
        }
      />
      <section className="flex flex-col items-center text-center">
        <RecipientAvatar r={r} size={64} />
        <h1 className="mt-3 text-[22px] font-bold">{r.name}</h1>
        <div className="mt-2 flex gap-2">
          <Chip>{CATEGORY_LABEL[r.category]}</Chip>
          {lock > 0 && (
            <Chip tone="warn">
              <Lock size={11} /> Unlocks in {lock}h
            </Chip>
          )}
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="rounded-row bg-surface p-4">
          <p className="text-[12px] text-mute">Paid this month</p>
          <p className="mt-1 text-[20px] font-bold num">{rs(month)}</p>
        </div>
        <div className="rounded-row bg-surface p-4">
          <p className="text-[12px] text-mute">Paid this year</p>
          <p className="mt-1 text-[20px] font-bold num">{rs(year)}</p>
        </div>
      </div>

      <Group title="Details" className="mt-6">
        {r.kind === "bank" && (
          <>
            <Row label="Bank" value={bankById(r.bankId)?.name} />
            <Row label="Account title" value={r.accountTitle} />
            <div className="rounded-row bg-surface p-4">
              <p className="text-[13px] text-mute">IBAN</p>
              <p className="mt-1 text-[16px] tracking-wide num">{groupIban(r.iban ?? "")}</p>
              <CopyButton className="mt-3 w-full" text={r.iban ?? ""} label="Copy IBAN" />
            </div>
          </>
        )}
        {r.kind === "bill" && (
          <>
            <Row label="Biller" value={r.biller} />
            <Row label="Consumer no." value={r.consumerNo} />
          </>
        )}
        {r.kind === "card" && <Row label="Charged on day" value={r.chargeDay} />}
        <Row label="Added" value={`${fmtDate(r.createdAt)} (${ago(r.createdAt, NOW)})`} />
      </Group>

      <Group title="Payments" className="mt-6">
        {rules.length === 0 && <p className="rounded-row bg-surface p-4 text-[14px] text-mute">No saved payments.</p>}
        {rules.map((x) => (
          <Row key={x.id} label={rs(x.amount)} sub={`${describeSchedule(x.schedule)}${x.status === "paused" ? " · Paused" : ""}`} chevron onClick={() => router.push(`/payments/${x.id}`)} />
        ))}
      </Group>

      <Group title="Recent history" className="mt-6">
        {hist.length === 0 && <p className="rounded-row bg-surface p-4 text-[14px] text-mute">Nothing paid yet.</p>}
        {hist.slice(0, 5).map((h) => (
          <ActivityRow key={h.id} item={h} recipient={r} account={account(h.accountId)} onClick={() => router.push(`/history/${h.id}`)} />
        ))}
      </Group>

      <Button block variant="ghost" className="mt-6 !text-danger" icon={<Trash2 size={16} />} onClick={() => setDel(true)}>
        Delete recipient
      </Button>

      <Sheet open={edit} onClose={() => setEdit(false)} title="Edit recipient" full>
        <RecipientForm
          initial={r}
          saveLabel="Save changes"
          onSave={async (nr) => {
            const ok = await requestReauth(`Save changes to ${nr.name}`);
            if (!ok) return;
            actions.updateRecipient(r.id, nr);
            setEdit(false);
          }}
        />
        <p className="mt-3 text-center text-[12px] text-mute">Changing the account or consumer number locks this recipient for 24 hours again.</p>
      </Sheet>

      <Sheet open={del} onClose={() => setDel(false)} title={activeRules.length ? "Can't delete yet" : `Delete ${r.name}?`}>
        {activeRules.length ? (
          <div className="space-y-2 pb-2">
            <p className="text-center text-[15px] text-mute">These saved payments still go to {r.name}. Pause or delete them first.</p>
            {activeRules.map((x) => (
              <Row key={x.id} label={rs(x.amount)} sub={describeSchedule(x.schedule)} chevron onClick={() => router.push(`/payments/${x.id}`)} />
            ))}
          </div>
        ) : (
          <>
            <p className="text-center text-[15px] text-mute">Past history stays. You can add them again later (with a new 24-hour lock).</p>
            <div className="mt-5 grid grid-cols-2 gap-2 pb-2">
              <Button variant="secondary" onClick={() => setDel(false)}>
                Keep
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  actions.deleteRecipient(r.id);
                  router.replace("/recipients");
                }}
              >
                Delete
              </Button>
            </div>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
