"use client";

import { PaymentForm } from "@/components/payment/PaymentForm";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";

export default function NewPayment() {
  return (
    <Screen nav={false}>
      <ScreenHeader back title="New payment" />
      <PaymentForm />
    </Screen>
  );
}
