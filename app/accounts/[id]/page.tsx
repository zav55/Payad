"use client";

import { Archive, BellRing, FileSpreadsheet, Pencil, Upload } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AccountForm } from "@/components/forms/AccountForm";
import { AccountCard } from "@/components/ui/AccountCard";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Group, Row } from "@/components/ui/Row";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { monthName, rs } from "@/lib/format";
import { describeSchedule } from "@/lib/schedule";
import { bankById, NOW, TODAY } from "@/lib/sample-data";
import { paidInMonth } from "@/lib/selectors";
import { useStore } from "@/lib/store";

function hoursAgo(iso: string) {
  const h = Math.round((new Date(NOW).getTime() - new Date(iso).getTime()) / 3_600_000);
  return h < 1 ? "just now" : h < 48 ? `${h}h ago` : `${Math.round(h / 24)} days ago`;
}

export default function AccountDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, account, recipient, actions } = useStore();
  const [edit, setEdit] = useState(false);
  const [archive, setArchive] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const a = account(id);
  if (!a)
    return (
      <Screen>
        <ScreenHeader back title="Account" />
        <EmptyState title="Account not found" />
      </Screen>
    );

  const bank = bankById(a.bankId);
  // Open the setup guide on its "Bank email alerts" step, not on step 1.
  const alertSetup = () => {
    localStorage.setItem("payad.setupStep", "4");
    router.push("/setup");
  };
  const rules = state.rules.filter((r) => r.accountId === a.id);
  const month = TODAY.slice(0, 7);
  const alertValue =
    a.alerts === "connected" ? (
      <span className="text-ok">Connected · last alert {a.lastAlertAt ? hoursAgo(a.lastAlertAt) : "never"}</span>
    ) : a.alerts === "none" ? (
      <span>No email alerts at {bank?.name}</span>
    ) : (
      <span className="text-warn">Not set up</span>
    );

  return (
    <Screen>
      <ScreenHeader
        back
        title={`${bank?.name} •••• ${a.last4}`}
        right={
          <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => setEdit(true)}>
            Edit
          </Button>
        }
      />
      <AccountCard account={a} paid={paidInMonth(state.history, month, a.id)} />
      {a.archived && <Chip tone="warn" className="mt-3">Archived</Chip>}

      <Group className="mt-5">
        <Row label="Account title" value={a.title} />
        <Row label="Type" value={a.type === "business" ? "Business" : "Personal"} />
        <Row label="Tags" value={a.tags.join(", ")} />
        <Row label="Paid out this month" value={rs(paidInMonth(state.history, month, a.id))} />
      </Group>

      <Group title="Bank alerts" className="mt-6">
        <Row icon={<BellRing size={18} />} label="Email alerts" sub={alertValue} chevron={a.alerts === "not_set"} onClick={a.alerts === "not_set" ? alertSetup : undefined} />
        {a.alerts === "not_set" && (
          <Button block variant="secondary" onClick={alertSetup}>
            Set up
          </Button>
        )}
      </Group>

      <Group title="Statements" className="mt-6">
        {a.statements.length === 0 && <p className="rounded-row bg-surface p-4 text-[14px] text-mute">No statements uploaded yet.</p>}
        {[...a.statements].reverse().map((m) => (
          <Row key={m} icon={<FileSpreadsheet size={18} />} label={`${monthName(Number(m.slice(5)) - 1)} ${m.slice(0, 4)}`} value="Read" />
        ))}
        <Button block variant="secondary" icon={<Upload size={16} />} onClick={() => file.current?.click()}>
          Upload statement
        </Button>
        <input
          ref={file}
          type="file"
          accept=".pdf,.xls,.xlsx,.csv"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files?.length) actions.uploadStatement(a.id, month);
          }}
        />
      </Group>

      <Group title="Payments from this account" className="mt-6">
        {rules.length === 0 && <p className="rounded-row bg-surface p-4 text-[14px] text-mute">None yet.</p>}
        {rules.map((r) => (
          <Row key={r.id} label={recipient(r.recipientId)?.name} sub={describeSchedule(r.schedule)} value={rs(r.amount)} chevron onClick={() => router.push(`/payments/${r.id}`)} />
        ))}
      </Group>

      {!a.archived && (
        <Button block variant="ghost" className="mt-6 !text-danger" icon={<Archive size={16} />} onClick={() => setArchive(true)}>
          Archive account
        </Button>
      )}

      <Sheet open={edit} onClose={() => setEdit(false)} title="Edit account" full>
        <AccountForm
          initial={a}
          saveLabel="Save changes"
          onSave={(x) => {
            actions.updateAccount(a.id, x);
            setEdit(false);
          }}
        />
      </Sheet>
      <Sheet open={archive} onClose={() => setArchive(false)} title="Archive this account?">
        <p className="text-center text-[15px] text-mute">
          It disappears from Home and pickers. History stays.{rules.some((r) => r.status === "active") ? " Move its active payments to another account first, or they'll keep using it." : ""}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 pb-2">
          <Button variant="secondary" onClick={() => setArchive(false)}>
            Keep
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              actions.archiveAccount(a.id);
              setArchive(false);
              router.replace("/accounts");
            }}
          >
            Archive
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}
