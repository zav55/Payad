"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, BookUser, ChevronsUpDown, History, Home, Inbox, Landmark, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { cx } from "@/components/ui/cx";
import { spring } from "@/components/ui/motion";

const PILL = [
  { href: "/home", label: "Home", Icon: Home },
  { href: "/inbox", label: "Inbox", Icon: Inbox },
  { href: "/payments", label: "Payments", Icon: ArrowLeftRight },
  { href: "/history", label: "History", Icon: History },
] as const;

export const MENU = [
  ...PILL,
  { href: "/recipients", label: "Recipients", Icon: BookUser },
  { href: "/accounts", label: "Accounts", Icon: Landmark },
  { href: "/settings", label: "Settings", Icon: Settings },
] as const;

const BLOBS = [
  { at: "30% 96%", r: "120%", delay: 0 },
  { at: "92% 70%", r: "70%", delay: 0.05 },
  { at: "10% 30%", r: "80%", delay: 0.1 },
];

export function useInboxCount() {
  const { state } = useStore();
  return state.tasks.filter((x) => ["draft_ready", "review", "waiting", "missed"].includes(x.status)).length;
}

/**
 * Floating glass pill with 4 icons + a separate round Agent button (inspiration 2).
 * Long-press or swipe up on the pill expands it into the full menu, from its own position.
 */
export function BottomNav() {
  const path = usePathname();
  const router = useRouter();
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const count = useInboxCount();
  const draftReady = state.tasks.some((x) => x.status === "draft_ready");
  const L = (k: string) => t(state.lang, k);

  const startPress = () => {
    longPressed.current = false;
    timer.current = setTimeout(() => {
      longPressed.current = true;
      navigator.vibrate?.(10);
      setOpen(true);
    }, 420);
  };
  const endPress = () => timer.current && clearTimeout(timer.current);

  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <>
      {/* Blob reveal behind the open menu (inspiration 3): three black blobs grow from the nav and merge. */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
            {reduce ? (
              <motion.div className="absolute inset-0 bg-black/85" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
            ) : (
              BLOBS.map((b, i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 bg-black/90"
                  initial={{ clipPath: `circle(0px at ${b.at})` }}
                  animate={{ clipPath: `circle(${b.r} at ${b.at})` }}
                  transition={{ type: "spring", bounce: 0, duration: 0.7, delay: b.delay }}
                />
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-[calc(12px+env(safe-area-inset-bottom))] z-50 mx-auto flex lg:hidden w-full max-w-[480px] items-end justify-center gap-3 px-4"
      >
        <motion.div
          layout
          transition={spring}
          className="glass overflow-hidden shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]"
          style={{ borderRadius: open ? 28 : 999 }}
          onPointerDown={open ? undefined : startPress}
          onPointerUp={endPress}
          onPointerLeave={endPress}
          onPanEnd={(_, info) => {
            if (!open && info.offset.y < -24) setOpen(true);
            if (open && info.offset.y > 40) setOpen(false);
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {open ? (
              <motion.ul
                key="menu"
                className="w-[240px] p-2"
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: 0.22, delay: 0.06 } }}
                exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.12 } }}
              >
                {MENU.map(({ href, label, Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      className={cx("flex h-12 items-center gap-3 rounded-2xl px-3 text-[16px]", isActive(href) ? "bg-ink/[0.08] font-medium text-ink" : "text-ink")}
                    >
                      <Icon size={20} strokeWidth={1.75} />
                      <span className="flex-1">{L(label)}</span>
                      {label === "Inbox" && count > 0 && <span className="text-[14px] text-mute num">{count}</span>}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            ) : (
              <motion.div
                key="pill"
                className="flex items-center gap-1 p-1.5"
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: 0.2, delay: 0.05 } }}
                exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.1 } }}
              >
                {PILL.map(({ href, label, Icon }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-label={L(label)}
                      aria-current={active ? "page" : undefined}
                      onClick={(e) => {
                        if (longPressed.current) e.preventDefault();
                      }}
                      onContextMenu={(e) => e.preventDefault()}
                      className="relative grid h-12 w-14 place-items-center rounded-full"
                    >
                      {active && <motion.span layoutId="nav-active" transition={spring} className="absolute inset-0 rounded-full bg-ink/[0.08]" />}
                      <Icon size={22} strokeWidth={1.75} className={cx("relative", active ? "text-ink" : "text-mute")} />
                      {label === "Inbox" && count > 0 && (
                        <span className="absolute right-2.5 top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent-fill px-1 text-[11px] font-bold text-white num">{count}</span>
                      )}
                    </Link>
                  );
                })}
                <button aria-label="Open full menu" onClick={() => setOpen(true)} className="grid h-12 w-9 place-items-center rounded-full text-mute">
                  <ChevronsUpDown size={18} strokeWidth={1.75} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.button
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.1 }}
          onClick={() => router.push("/agent")}
          aria-label={draftReady ? "Agent. A draft is ready" : "Agent"}
          className={cx("grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent shadow-[0_10px_28px_-10px_rgba(12,90,252,0.7)]", draftReady && "pulse")}
        >
          <Sparkles size={24} strokeWidth={1.75} />
        </motion.button>
      </nav>
    </>
  );
}
