"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccountCard } from "@/components/ui/AccountCard";
import { Button, IconButton } from "@/components/ui/Button";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { rs } from "@/lib/format";
import { TODAY } from "@/lib/sample-data";
import { paidInMonth } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/** Card stack (inspiration 5): stacked, fans out when tapped. */
export default function Accounts() {
  const router = useRouter();
  const { state } = useStore();
  const reduce = useReducedMotion();
  const [spread, setSpread] = useState(false);
  const accounts = state.accounts.filter((a) => !a.archived);
  const archived = state.accounts.filter((a) => a.archived);
  const month = TODAY.slice(0, 7);
  const total = paidInMonth(state.history, month);

  return (
    <Screen>
      <ScreenHeader
        title="Accounts"
        large
        sub={`${accounts.length} accounts · ${rs(total)} paid out this month`}
        right={
          <IconButton label="Add account" onClick={() => router.push("/accounts/new")} className="!border-0 !bg-grad">
            <Plus size={20} />
          </IconButton>
        }
      />
      <p className="mb-3 mt-1 px-1 text-[12px] text-mute">{spread ? "Tap a card to open it." : "Tap the stack to spread the cards."}</p>
      <div className="relative" onClick={() => !spread && setSpread(true)}>
        {accounts.map((a, i) => (
          <motion.div
            key={a.id}
            layout={!reduce}
            transition={{ type: "spring", stiffness: 300, damping: 30, delay: spread ? i * 0.03 : 0 }}
            style={{ marginTop: i === 0 ? 0 : spread ? 12 : -132, zIndex: i, position: "relative" }}
            initial={reduce ? false : { y: 30, opacity: 0, rotate: i % 2 ? 2 : -2 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
          >
            <AccountCard
              account={a}
              paid={paidInMonth(state.history, month, a.id)}
              onClick={() => {
                if (spread) router.push(`/accounts/${a.id}`);
              }}
              className="shadow-[0_-12px_30px_-12px_rgba(0,0,0,0.6)]"
            />
          </motion.div>
        ))}
      </div>
      {spread && (
        <Button variant="ghost" block className="mt-2" onClick={() => setSpread(false)}>
          Stack cards
        </Button>
      )}
      {archived.length > 0 && <p className="mt-6 px-1 text-[13px] text-mute">{archived.length} archived account{archived.length > 1 ? "s" : ""} hidden. Their history stays.</p>}
    </Screen>
  );
}
