"use client";

import { Snowflake, WifiOff } from "lucide-react";
import { useState } from "react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Group } from "@/components/ui/Row";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { SuccessScreen } from "@/components/ui/SuccessScreen";
import { useStore } from "@/lib/store";

/** The shared states in one place, so they can be checked and reviewed together. */
export default function SystemScreens() {
  const { state, actions, toast, requestReauth } = useStore();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);

  if (success)
    return (
      <SuccessScreen
        title="Recipient added"
        body="Locked for 24 hours for your safety."
        actions={
          <Button block size="lg" className="!bg-white !bg-none !text-[#2a1f6b]" onClick={() => setSuccess(false)}>
            Done
          </Button>
        }
      />
    );

  return (
    <Screen>
      <ScreenHeader back title="System screens" />
      <p className="px-1 text-[13px] text-mute">Shared states used across the app.</p>

      <Group title="Banners" className="mt-5">
        <Banner tone="danger" icon={<Snowflake size={18} />} action={<Button size="sm" variant="secondary">Unfreeze</Button>}>
          Everything is frozen. No reminders or calls.
        </Banner>
        <Banner tone="warn" icon={<WifiOff size={18} />}>
          You&apos;re offline. Changes will sync.
        </Banner>
        <Button block variant="secondary" onClick={() => (state.mode === "paused" ? actions.unfreeze() : actions.freeze())}>
          {state.mode === "paused" ? "Unfreeze (needs fingerprint)" : "Try the real freeze banner"}
        </Button>
      </Group>

      <Group title="Toasts and re-auth" className="mt-6">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => toast("IBAN copied", "ok")}>
            Show toast
          </Button>
          <Button variant="secondary" onClick={async () => toast((await requestReauth("Check the fingerprint sheet")) ? "Confirmed" : "Cancelled")}>
            Re-auth sheet
          </Button>
        </div>
      </Group>

      <Group title="Success screen" className="mt-6">
        <Button block variant="secondary" onClick={() => setSuccess(true)}>
          Show success screen
        </Button>
      </Group>

      <Group title="Error" className="mt-6">
        {error ? (
          <div className="rounded-card bg-surface">
            <ErrorScreen title="We couldn't load your payments" body="Check your connection and try again. Nothing was changed." onRetry={() => setError(false)} />
          </div>
        ) : (
          <Button block variant="secondary" onClick={() => setError(true)}>
            Show error screen
          </Button>
        )}
      </Group>

      <Group title="Loading" className="mt-6">
        <SkeletonRows n={3} />
      </Group>

      <Group title="Empty state" className="mt-6">
        <div className="rounded-card bg-surface">
          <EmptyState title="Nothing to send" body="When you say Yes to a reminder, the draft shows up here." />
        </div>
      </Group>
    </Screen>
  );
}
