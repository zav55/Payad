"use client";

import { useParams } from "next/navigation";
import { PaymentForm } from "@/components/payment/PaymentForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { useStore } from "@/lib/store";

export default function EditPayment() {
  const { id } = useParams<{ id: string }>();
  const { rule } = useStore();
  const r = rule(id);
  return (
    <Screen nav={false}>
      <ScreenHeader back title="Edit payment" />
      {r ? <PaymentForm existing={r} /> : <EmptyState title="This payment was deleted" />}
    </Screen>
  );
}
