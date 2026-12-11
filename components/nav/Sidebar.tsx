"use client";

import { motion } from "framer-motion";
import { ChevronsUpDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { t } from "@/lib/i18n";
import { OWNER } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/components/ui/cx";
import { spring } from "@/components/ui/motion";
import { MENU, useInboxCount } from "./BottomNav";
import { MODES, Switcher } from "./Switcher";

/** Computer and laptop navigation (1024px and wider). Phones and tablets keep the floating pill. */
export function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const { state } = useStore();
  const [switcher, setSwitcher] = useState(false);
  const count = useInboxCount();
  const draftReady = state.tasks.some((x) => x.status === "draft_ready");
  const business = state.businesses.find((b) => b.id === state.businessId);
  const mode = MODES.find((m) => m.value === state.mode)!;
  const L = (k: string) => t(state.lang, k);
  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <>
      <aside aria-label="Main" className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-bg px-3 pb-4 pt-5 lg:flex">
        <Link href="/home" className="flex items-center gap-2.5 px-3 pb-5">
          <span className="relative grid h-8 w-8 place-items-center rounded-[10px] bg-black text-[15px] font-bold text-white">
            P
            <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-yellow" />
          </span>
          <span className="text-[19px] font-semibold tracking-[-0.02em]">Payad</span>
        </Link>

        <button
          onClick={() => setSwitcher(true)}
          className="card mb-4 flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-surface-2"
        >
          <Avatar name={business?.kind === "personal" ? OWNER.name : (business?.name ?? "")} size={32} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium">{business?.name}</span>
            <span className="flex items-center gap-1.5 text-[12px] text-mute">
              <span className="h-2 w-2 rounded-full" style={{ background: mode.color }} />
              Agent {mode.label.toLowerCase()}
            </span>
          </span>
          <ChevronsUpDown size={16} className="text-mute" />
        </button>

        <nav className="flex-1 space-y-0.5">
          {MENU.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "relative flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors duration-150",
                  active ? "font-medium text-ink" : "text-mute hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                {active && <motion.span layoutId="side-active" transition={spring} className="absolute inset-0 rounded-xl bg-ink/[0.07]" />}
                <Icon size={19} strokeWidth={1.75} className="relative" />
                <span className="relative flex-1">{L(label)}</span>
                {label === "Inbox" && count > 0 && (
                  <span className="relative grid h-5 min-w-5 place-items-center rounded-full bg-accent-fill px-1.5 text-[11px] font-bold text-white num">{count}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <motion.button
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.1 }}
          onClick={() => router.push("/agent")}
          className={cx(
            "mb-3 flex h-12 items-center justify-center gap-2 rounded-full bg-accent-fill text-[15px] font-semibold text-on-accent transition-[filter] hover:brightness-110",
            draftReady && "pulse",
          )}
        >
          <Sparkles size={18} strokeWidth={1.9} /> {L("Agent")}
        </motion.button>

        <Link href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-ink/[0.04]">
          <Avatar name={OWNER.name} size={32} />
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-medium">{OWNER.name}</span>
            <span className="block text-[12px] text-mute">Owner</span>
          </span>
        </Link>
      </aside>
      <Switcher open={switcher} onClose={() => setSwitcher(false)} align="left" />
    </>
  );
}
