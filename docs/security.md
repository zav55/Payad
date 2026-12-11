# Security

The promise: **money can only move with the owner's own bank OTP or biometric, on his own phone.** Even if Payad were fully hacked, no rupee could move. Nothing can promise zero fraud; what remains is a stolen unlocked phone or the owner being tricked into approving, which the bank's checks, phone lock and the "amount in words" review cover.

## Do

- Let the bank do the final step, every time.
- Take amounts, accounts and dates only from saved rules, never from AI output at send time.
- Passkey login (fingerprint/face) on a registered device; new device needs authenticator code plus email alert. Sign-ups closed per org; only invited numbers.
- Re-ask fingerprint before adding a recipient, editing a rule, or any review over Rs 100,000.
- Lock new recipients for 24 hours. Red warning on recipients under 7 days old for big amounts.
- Optional Rs 1 test to a new recipient before big amounts.
- WhatsApp: ignore every number except the owner's. Buttons work once and expire after 2 hours.
- Calls: outbound to the owner only; never take instructions on inbound calls.
- Second-channel alerts (email) for every new recipient, rule change and review.
- Freeze button: one tap pauses everything.
- Encrypt IBANs; keep service keys server-side only; cap Anthropic and Twilio spend.
- Audit log is add-only. The developer can fix the app but cannot see full IBANs, approve or delete history.
- Test with Rs 100 before real use.

## Don't

- Store or ask for bank passwords, MPIN, OTP or card numbers.
- Automate logging into any bank website or app.
- Treat a "yes" on a call or WhatsApp as permission to move money. Voices can be cloned and WhatsApp accounts get hijacked.
- Let the voice agent change an amount or recipient.
- Send anything automatically when the owner doesn't answer.
- Ask for Gmail passwords; use a forwarding rule only.

## Legal

Level 1 is software (reminders, drafts, records) and needs no SBP licence. Before selling Level 2 (drafts inside banks for many customers), get a fintech lawyer's opinion against SBP's draft Open Banking Regulations (Oct 2026).
