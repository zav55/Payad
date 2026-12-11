import { LegalPage } from "@/components/LegalPage";

export default function Terms() {
  return (
    <LegalPage
      title="Terms"
      points={[
        "Payad is a reminder and record-keeping tool. You make every payment yourself, from your own bank app.",
        "You're responsible for checking the amount, recipient and account before you send.",
        "Payad isn't a bank and doesn't hold, move or guarantee any money.",
        "The subscription is monthly and you can cancel any time.",
      ]}
    />
  );
}
