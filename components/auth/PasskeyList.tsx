"use client";

import { Fingerprint, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Row } from "@/components/ui/Row";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { fmtDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { plainError, supabase } from "@/lib/supabase";

type Passkey = { id: string; friendly_name?: string; created_at: string; last_used_at?: string };

/** The real passkeys on this account: add one on this device, or remove an old phone's. */
export function PasskeyList() {
  const { requestReauth, toast } = useStore();
  const [keys, setKeys] = useState<Passkey[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase().auth.passkey.list();
    if (error) setError(plainError(error));
    setKeys(data ?? []);
  }, []);

  useEffect(() => {
    let alive = true;
    supabase()
      .auth.passkey.list()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) setError(plainError(error));
        setKeys(data ?? []);
      });
    return () => {
      alive = false;
    };
  }, []);

  const add = async () => {
    setBusy(true);
    setError(null);
    const { error } = await supabase().auth.registerPasskey();
    setBusy(false);
    if (error) return setError(plainError(error));
    toast("Passkey added", "ok");
    void load();
  };

  const remove = async (k: Passkey) => {
    if (keys && keys.length <= 1) return setError("This is your only passkey. Add another before removing it.");
    if (!(await requestReauth(`Remove ${k.friendly_name ?? "this passkey"}`))) return;
    const { error } = await supabase().auth.passkey.delete({ passkeyId: k.id });
    if (error) return setError(plainError(error));
    toast("Passkey removed", "ok");
    void load();
  };

  return (
    <div className="space-y-2 pb-2">
      {!keys ? (
        <SkeletonRows n={2} />
      ) : (
        keys.map((k) => (
          <Row
            key={k.id}
            icon={<Fingerprint size={18} />}
            label={k.friendly_name || "Passkey"}
            sub={`Added ${fmtDate(k.created_at.slice(0, 10))}${k.last_used_at ? ` · last used ${fmtDate(k.last_used_at.slice(0, 10))}` : ""}`}
            right={
              <Button size="sm" variant="ghost" className="!text-danger" onClick={() => remove(k)}>
                Remove
              </Button>
            }
          />
        ))
      )}
      {error && <Banner tone="danger">{error}</Banner>}
      <Button block variant="secondary" icon={<Plus size={18} />} onClick={add} disabled={busy}>
        {busy ? "Waiting for your device…" : "Add a passkey on this device"}
      </Button>
    </div>
  );
}
