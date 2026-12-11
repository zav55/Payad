"use client";

import { Snowflake, WifiOff } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { BottomNav } from "./nav/BottomNav";
import { Sidebar } from "./nav/Sidebar";
import { Banner } from "./ui/Banner";
import { Button } from "./ui/Button";
import { ReauthSheet } from "./ui/ReauthSheet";
import { SkeletonRows, Skeleton } from "./ui/Skeleton";
import { Toaster } from "./ui/Toaster";

const NAV_ROOTS = ["/home", "/inbox", "/payments", "/history", "/recipients", "/accounts", "/settings", "/system"];
const PUBLIC = ["/", "/sign-in", "/privacy", "/terms"];
const NO_NAV = [/\/new$/, /\/edit$/, /^\/draft/, /^\/review/, /^\/agent/];

function showsNav(path: string) {
  return NAV_ROOTS.some((r) => path === r || path.startsWith(r + "/")) && !NO_NAV.some((re) => re.test(path));
}

function LoadingShell() {
  return (
    <div className="mx-auto max-w-[480px] space-y-4 px-4 pt-14">
      <Skeleton className="h-7 w-40" />
      <Skeleton className="h-[184px] w-full rounded-card" />
      <SkeletonRows n={4} />
    </div>
  );
}

// Sample-data phase: render on the client only, so dates and session state never mismatch.
const noopSubscribe = () => () => {};

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { state, online, actions } = useStore();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const auth = useAuth();
  const open = PUBLIC.some((p) => path === p || path.startsWith(p + "/"));
  // App screens need a signed-in owner (or "look around with sample data").
  const blocked = !open && (auth.status === "out" || (auth.status === "in" && auth.needsTotp));
  const touch = useRef<{ x: number; y: number } | null>(null);

  // Back is a swipe from the left edge.
  useEffect(() => {
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      touch.current = t && t.clientX < 24 ? { x: t.clientX, y: t.clientY } : null;
    };
    const end = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!touch.current || !t) return;
      if (t.clientX - touch.current.x > 80 && Math.abs(t.clientY - touch.current.y) < 60) router.back();
      touch.current = null;
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [router]);

  useEffect(() => {
    if (blocked) router.replace("/sign-in");
  }, [blocked, router]);

  if (!mounted || (!open && auth.status === "loading") || blocked) return <LoadingShell />;

  const inApp = path !== "/" && !path.startsWith("/sign-in") && !path.startsWith("/setup");
  const nav = showsNav(path);

  return (
    <div className={nav ? "lg:pl-[264px]" : undefined}>
      {inApp && (state.mode === "paused" || !online) && (
        <div className="sticky top-0 z-[45] mx-auto max-w-[480px] space-y-2 px-4 lg:max-w-[760px] lg:px-8 pt-[calc(8px+env(safe-area-inset-top))]">
          {state.mode === "paused" && (
            <Banner
              tone="danger"
              icon={<Snowflake size={18} />}
              action={
                <Button size="sm" variant="secondary" onClick={() => actions.unfreeze()}>
                  Unfreeze
                </Button>
              }
            >
              Everything is frozen. No reminders or calls.
            </Banner>
          )}
          {!online && (
            <Banner tone="warn" icon={<WifiOff size={18} />}>
              You&apos;re offline. Changes will sync.
            </Banner>
          )}
        </div>
      )}
      {children}
      {nav && <BottomNav />}
      {nav && <Sidebar />}
      <Toaster />
      <ReauthSheet />
    </div>
  );
}
