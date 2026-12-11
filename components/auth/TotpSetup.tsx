"use client";

import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { plainError, supabase } from "@/lib/supabase";
import { CodeBoxes } from "./CodeBoxes";

type Enrolled = { factorId: string; qr: string; secret: string };

/**
 * Adds Payad to an authenticator app (Google or Microsoft Authenticator).
 * Shows the real QR code from Supabase and checks the first code.
 */
export function TotpSetup({ onDone }: { onDone: () => void }) {
  const [enrolled, setEnrolled] = useState<Enrolled | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const sb = supabase();
      // A setup that was started and never finished blocks a new one; clear it first.
      const { data: list } = await sb.auth.mfa.listFactors();
      for (const f of list?.all ?? []) if (f.factor_type === "totp" && f.status === "unverified") await sb.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `Payad ${new Date().toISOString().slice(0, 10)}`, issuer: "Payad" });
      if (!alive) return;
      if (error || !data) return setError(plainError(error));
      setEnrolled({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    })();
    return () => {
      alive = false;
    };
  }, []);

  const check = async () => {
    if (!enrolled) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase().auth.mfa.challengeAndVerify({ factorId: enrolled.factorId, code });
    setBusy(false);
    if (error) {
      setCode("");
      return setError(plainError(error));
    }
    onDone();
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center gap-3">
        {enrolled ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={enrolled.qr} alt="QR code for your authenticator app" className="h-44 w-44 rounded-2xl bg-white p-2" />
        ) : (
          <Skeleton className="h-44 w-44 rounded-2xl" />
        )}
        {enrolled && <p className="max-w-full break-all rounded-full bg-surface px-3 py-1 text-center text-[13px] text-mute num">{enrolled.secret.match(/.{1,4}/g)?.join(" ")}</p>}
      </div>
      <p className="mb-2 mt-5 px-1 text-[13px] text-mute">Scan it, then enter the 6-digit code from the app</p>
      <CodeBoxes value={code} onChange={setCode} />
      {error && (
        <Banner tone="danger" className="mt-3">
          {error}
        </Banner>
      )}
      <Button block size="lg" className="mt-5" disabled={code.length < 6 || busy || !enrolled} icon={<ShieldCheck size={18} />} onClick={check}>
        {busy ? "Checking…" : "Check and turn on"}
      </Button>
    </div>
  );
}
