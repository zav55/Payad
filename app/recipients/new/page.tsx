"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RecipientForm } from "@/components/forms/RecipientForm";
import { Button } from "@/components/ui/Button";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { SuccessScreen } from "@/components/ui/SuccessScreen";
import { useStore } from "@/lib/store";

export default function NewRecipient() {
  const router = useRouter();
  const { state, actions, requestReauth } = useStore();
  const [done, setDone] = useState<{ id: string; name: string } | null>(null);

  if (done)
    return (
      <SuccessScreen
        title={`${done.name} added`}
        body={`Locked for 24 hours for your safety. We emailed ${state.settings.email} about it.`}
        actions={
          <>
            <Button block size="lg" variant="outline" className="!border-white/40 !text-white" onClick={() => router.push("/payments/new")}>
              Set up a payment
            </Button>
            <Button block size="lg" className="!bg-white !bg-none !text-[#2a1f6b]" onClick={() => router.replace(`/recipients/${done.id}`)}>
              Done
            </Button>
          </>
        }
      />
    );

  return (
    <Screen nav={false}>
      <ScreenHeader back title="Add recipient" />
      <div className="pt-2">
        <RecipientForm
          onSave={async (r) => {
            const ok = await requestReauth(`Add ${r.name} as a recipient`);
            if (!ok) return;
            const id = actions.addRecipient(r);
            setDone({ id, name: r.name });
          }}
        />
      </div>
    </Screen>
  );
}
