"use client";

import { useRouter } from "next/navigation";
import { AccountForm } from "@/components/forms/AccountForm";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { useStore } from "@/lib/store";

export default function NewAccount() {
  const router = useRouter();
  const { actions, toast } = useStore();
  return (
    <Screen nav={false}>
      <ScreenHeader back title="Add account" />
      <div className="pt-2">
        <AccountForm
          onSave={(a) => {
            const id = actions.addAccount(a);
            toast("Account added", "ok");
            router.replace(`/accounts/${id}`);
          }}
        />
      </div>
    </Screen>
  );
}
