import { BankMark } from "@/components/ui/Avatar";
import { groupIban } from "@/lib/format";
import { bankById } from "@/lib/sample-data";
import type { Account, Recipient } from "@/lib/types";

export function sendSteps(acc?: Account, rec?: Recipient): string {
  const bank = bankById(acc?.bankId)?.name.replace(/ Bank$/, "") ?? "bank";
  if (rec?.kind === "bill") return `Open your ${bank} app. Tap Bill payment, then ${rec.biller}. Enter the consumer number and the amount, then your OTP.`;
  if (rec?.kind === "card") return `This is charged to your card on file. Check the card has enough limit.`;
  return `Open your ${bank} app. Tap Payees, then ${rec?.name}. Enter the amount, then your OTP.`;
}

export function FromCard({ acc }: { acc?: Account }) {
  const bank = bankById(acc?.bankId);
  return (
    <div className="flex items-center gap-3 rounded-row p-3" style={{ background: bank?.color, color: bank?.ink }}>
      <BankMark bankId={acc?.bankId} size={40} />
      <div className="flex-1">
        <p className="text-[15px] font-semibold">{bank?.name}</p>
        <p className="text-[13px] opacity-80 num">
          •••• {acc?.last4} · {acc?.type === "business" ? "Business" : "Personal"}
        </p>
      </div>
    </div>
  );
}

export function ToCard({ rec }: { rec?: Recipient }) {
  const bank = bankById(rec?.bankId);
  return (
    <div className="rounded-row bg-surface p-4">
      <p className="text-[17px] font-semibold">{rec?.name}</p>
      {rec?.kind === "bank" && (
        <>
          <p className="text-[13px] text-mute">
            {bank?.name} · {rec.accountTitle}
          </p>
          <p className="mt-2 text-[16px] tracking-wide num">{groupIban(rec.iban ?? "")}</p>
        </>
      )}
      {rec?.kind === "bill" && (
        <p className="mt-1 text-[14px] text-mute">
          {rec.biller} · Consumer no. <span className="text-ink num">{rec.consumerNo}</span>
        </p>
      )}
      {rec?.kind === "card" && <p className="mt-1 text-[14px] text-mute">Card subscription · charged on day {rec.chargeDay}</p>}
    </div>
  );
}

