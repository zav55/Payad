import { LegalPage } from "@/components/LegalPage";

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      points={[
        "Payad never sends money, never logs in to your bank, and never asks for your bank password, MPIN, OTP or card number.",
        "We store the payments you save, the recipients you add (IBANs are encrypted), the bank alert emails you forward and the statements you upload.",
        "We use this only to remind you, prepare drafts and keep your history. We don't sell it or share it for advertising.",
        "WhatsApp messages and calls go through Meta and our calling provider only to reach you.",
        "You can export everything or delete your account from Settings at any time.",
      ]}
    />
  );
}
