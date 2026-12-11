"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, FileUp, Mail, MessageCircle, Phone, Plus, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AccountForm } from "@/components/forms/AccountForm";
import { RecipientForm } from "@/components/forms/RecipientForm";
import { BankMark, RecipientAvatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CopyButton } from "@/components/ui/CopyButton";
import { cx } from "@/components/ui/cx";
import { Field, inputCls, Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { SuccessScreen } from "@/components/ui/SuccessScreen";
import { bankById, BUSINESSES, CATEGORY_LABEL, FORWARD_ADDRESS, OWNER, PAYAD_CALLS, PAYAD_WHATSAPP } from "@/lib/sample-data";
import { logSignIn, useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { downloadVcard } from "@/lib/vcard";

const TITLES = [
  "Your business",
  "Your accounts",
  "Your recipients",
  "Save payees in your bank apps",
  "Bank email alerts",
  "Forward alerts to Payad",
  "WhatsApp and calls",
  "Upload statements",
];

function Tick({ done, onClick, label }: { done: boolean; onClick: () => void; label: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      aria-pressed={done}
      aria-label={label}
      className={cx("flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium", done ? "border-accent/40 bg-accent/15 text-accent" : "border-line bg-surface-2 text-mute")}
    >
      <Check size={14} /> Done
    </motion.button>
  );
}

function Status({ ok, waiting, done }: { ok: boolean; waiting: string; done: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium", ok ? "bg-ok/10 text-ok" : "bg-warn/10 text-warn")}>
      <span className={cx("h-2 w-2 rounded-full", ok ? "bg-ok" : "bg-warn animate-pulse")} />
      {ok ? done : waiting}
    </span>
  );
}

const EMAIL_STEPS: Record<string, string> = {
  meezan: "Open the Meezan app. Tap More, then Alert settings, then Email alerts. Turn them on for Funds transfer.",
  hbl: "Open HBL Mobile. Tap Settings, then Notifications, then Email. Turn on Transactions.",
  ubl: "Open UBL Digital. Tap Profile, then Alerts. Turn on Email for transfers.",
  alfalah: "Open the Alfa app. Tap Settings, then Notification preferences, then Email. Turn it on.",
};

export default function Setup() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { state, actions, toast } = useStore();
  const auth = useAuth();
  // Leave and resume: remember the step on this device.
  const [step, setStep] = useState(() => {
    const s = typeof window === "undefined" ? 0 : Number(localStorage.getItem("payad.setupStep"));
    return s > 0 && s < 8 ? s : 0;
  });
  const [biz, setBiz] = useState(auth.status === "in" ? "" : BUSINESSES[0]!.name);
  const [me, setMe] = useState(OWNER.name);
  const [addAcc, setAddAcc] = useState(false);
  const [addRec, setAddRec] = useState(false);
  const [payeesDone, setPayeesDone] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<Record<string, "done" | "none">>({});
  const [gmail, setGmail] = useState<"waiting" | "code" | "connected">("waiting");
  const [wa, setWa] = useState(false);
  const [uploads, setUploads] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    localStorage.setItem("payad.setupStep", String(step));
  }, [step]);

  // Sample: the Gmail confirmation code "arrives" a few seconds after this step opens.
  useEffect(() => {
    if (step !== 5 || gmail !== "waiting") return;
    const a = setTimeout(() => setGmail("code"), 3500);
    return () => clearTimeout(a);
  }, [step, gmail]);

  const accounts = state.accounts.filter((a) => !a.archived);
  const banks = useMemo(() => [...new Set(accounts.map((a) => a.bankId))], [accounts]);
  const bankRecipients = state.recipients.filter((r) => r.kind === "bank");

  const next = () => (step < 7 ? setStep(step + 1) : finish());
  const finish = async () => {
    // Signed in: the business is created in the database, with you as its owner.
    if (auth.status === "in") {
      const sb = supabase();
      const uid = auth.session?.user.id ?? "";
      const { data: mine } = await sb.from("members").select("org_id").eq("user_id", uid).limit(1);
      if (!mine?.length) {
        const { error } = await sb.rpc("create_org", { p_name: biz.trim() || "My business", p_kind: "business" });
        if (error) return toast(`Couldn't save your business: ${error.message}`, "danger");
        await logSignIn("an invite").catch(() => {});
      }
    }
    localStorage.removeItem("payad.setupStep");
    actions.logEvent("create", "Finished setup");
    setFinished(true);
  };

  if (finished)
    return (
      <SuccessScreen
        title="You're set."
        body="Payad will remind you before every payment."
        actions={
          <Button block size="lg" className="!bg-yellow !text-black" onClick={() => router.push("/home")}>
            Go to Home
          </Button>
        }
      />
    );

  return (
    <Screen nav={false} className="flex flex-col">
      <ScreenHeader
        back={step === 0 ? "/sign-in" : undefined}
        title={<span className="text-[14px] font-medium text-mute num">Step {step + 1} of 8</span>}
        right={
          <Button variant="ghost" size="sm" onClick={() => router.push("/home")}>
            Finish later
          </Button>
        }
      />
      {step > 0 && (
        <button onClick={() => setStep(step - 1)} className="-mt-1 mb-1 self-start text-[14px] text-mute">
          ‹ Back
        </button>
      )}
      <div className="mb-5 flex gap-1.5" aria-hidden>
        {TITLES.map((_, i) => (
          <span key={i} className={cx("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-accent-fill text-on-accent" : "bg-line")} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          className="flex flex-1 flex-col"
          initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "circle(0% at 90% 10%)" }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: "circle(150% at 90% 10%)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "circle(0% at 10% 90%)" }}
          transition={{ type: "spring", bounce: 0, duration: 0.6 }}
        >
          <h1 className="text-[26px] font-bold leading-tight">{TITLES[step]}</h1>

          {step === 0 && (
            <div className="mt-5 space-y-4">
              <Field label="Business name">
                <input className={inputCls} value={biz} onChange={(e) => setBiz(e.target.value)} />
              </Field>
              <Field label="Your name">
                <input className={inputCls} value={me} onChange={(e) => setMe(e.target.value)} />
              </Field>
              <Field label="Language for the app, WhatsApp and calls">
                <Segmented
                  value={state.lang}
                  onChange={(v) => {
                    actions.setLang(v);
                    actions.updateSettings({ voiceLang: v });
                  }}
                  options={[
                    { value: "ur", label: "اردو" },
                    { value: "en", label: "English" },
                  ]}
                />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="mt-2 space-y-3">
              <p className="text-[15px] text-mute">Add every bank account you pay from, company and personal.</p>
              {accounts.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-row bg-surface p-3">
                  <BankMark bankId={a.bankId} />
                  <div className="flex-1">
                    <p className="text-[15px]">{bankById(a.bankId)?.name} •••• {a.last4}</p>
                    <p className="text-[13px] text-mute">
                      {a.title} · {a.type === "business" ? "Business" : "Personal"}
                    </p>
                  </div>
                  <Check size={18} className="text-accent" />
                </div>
              ))}
              <Button variant="secondary" block icon={<Plus size={18} />} onClick={() => setAddAcc(true)}>
                Add account
              </Button>
              <p className="rounded-2xl bg-surface px-4 py-3 text-[13px] text-mute">We never ask for your bank password, MPIN, OTP or card number.</p>
            </div>
          )}

          {step === 2 && (
            <div className="mt-2 space-y-2">
              <p className="mb-1 text-[15px] text-mute">People and companies you pay. You can add more later.</p>
              {state.recipients.slice(0, 6).map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-row bg-surface p-3">
                  <RecipientAvatar r={r} size={36} />
                  <p className="flex-1 text-[15px]">{r.name}</p>
                  <Chip>{CATEGORY_LABEL[r.category]}</Chip>
                </div>
              ))}
              <Button variant="secondary" block icon={<UserPlus size={18} />} onClick={() => setAddRec(true)}>
                Add recipient
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="mt-2 space-y-2">
              <p className="mb-1 text-[15px] text-mute">Add your recipients as saved payees inside each bank app. Then sending is a few taps, and banks often give saved payees higher limits.</p>
              {banks.map((b) => (
                <div key={b} className="flex items-center gap-3 rounded-row bg-surface p-3">
                  <BankMark bankId={b} />
                  <div className="flex-1">
                    <p className="text-[15px]">{bankById(b)?.name} app</p>
                    <p className="text-[13px] text-mute">{bankRecipients.slice(0, 3).map((r) => r.name).join(", ")}…</p>
                  </div>
                  <Tick done={payeesDone.includes(b)} label={`Payees saved in ${bankById(b)?.name}`} onClick={() => setPayeesDone((x) => (x.includes(b) ? x.filter((y) => y !== b) : [...x, b]))} />
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="mt-2 space-y-2">
              <p className="mb-1 text-[15px] text-mute">Turn on email alerts for transfers. Payad reads them to keep your history right.</p>
              {banks.map((b) => {
                const bank = bankById(b);
                const st = alerts[b];
                return (
                  <div key={b} className="rounded-row bg-surface p-3">
                    <div className="flex items-center gap-3">
                      <BankMark bankId={b} />
                      <p className="flex-1 text-[15px]">{bank?.name}</p>
                      {bank?.hasEmailAlerts !== false && <Tick done={st === "done"} label={`Email alerts on for ${bank?.name}`} onClick={() => setAlerts((x) => { const n = { ...x }; if (st === "done") delete n[b]; else n[b] = "done"; return n; })} />}
                    </div>
                    <p className="mt-2 text-[13px] text-mute">{EMAIL_STEPS[b] ?? "Open your bank app. Tap Settings, then Alerts, then Email. Turn them on for transfers."}</p>
                    <button onClick={() => setAlerts((x) => ({ ...x, [b]: "none" }))} className={cx("mt-2 text-[13px]", st === "none" ? "text-warn" : "text-accent")}>
                      {st === "none" ? "No email alerts. Payad will use your statements instead." : "This bank has no email alerts"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {step === 5 && (
            <div className="mt-2 space-y-3">
              <p className="text-[15px] text-mute">Forward your bank alert emails to your private Payad address.</p>
              <div className="rounded-row bg-surface p-4">
                <p className="text-[13px] text-mute">Your private address</p>
                <p className="mt-1 break-all text-[17px] font-semibold">{FORWARD_ADDRESS}</p>
                <CopyButton className="mt-3 w-full" text={FORWARD_ADDRESS} label="Copy address" />
              </div>
              <ol className="space-y-2">
                {[
                  "Open Gmail on a computer. Click the gear icon, then See all settings.",
                  "Open Forwarding and POP/IMAP. Click Add a forwarding address and paste the address above.",
                  "Gmail sends us a confirmation code. It appears below in a moment",
                  "Make a filter for emails from your banks that forwards them to your Payad address.",
                ].map((s, i) => (
                  <li key={i} className="flex gap-3 rounded-row bg-surface p-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-[13px] font-semibold num">{i + 1}</span>
                    <div className="flex-1">
                      <p className="text-[14px]">{s}</p>
                      {/* screenshot placeholder: phase 4 adds real annotated screenshots */}
                      <div className="mt-2 h-16 rounded-xl border border-dashed border-line bg-bg/50 p-2">
                        <div className="h-2 w-1/2 rounded bg-line" />
                        <div className="mt-2 h-2 w-3/4 rounded bg-line/60" />
                        <div className="mt-2 h-4 w-20 rounded bg-accent/40" />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="rounded-row bg-surface p-4">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 text-[15px]">
                    <Mail size={18} className="text-mute" /> Gmail confirmation
                  </p>
                  <Status ok={gmail === "connected"} waiting="Waiting" done="Connected" />
                </div>
                <AnimatePresence>
                  {gmail !== "waiting" && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3">
                      <p className="text-[13px] text-mute">Code from Gmail (paste it into Gmail&apos;s box)</p>
                      <div className="mt-1 flex items-center gap-2">
                        <p className="flex-1 text-[24px] font-bold tracking-widest num">384 912 044</p>
                        <CopyButton text="384912044" label="Copy" />
                      </div>
                      {gmail === "code" && (
                        <Button block variant="secondary" className="mt-3" onClick={() => setGmail("connected")}>
                          I&apos;ve pasted it
                        </Button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="mt-2 space-y-3">
              <p className="text-[15px] text-mute">Payad reminds you on WhatsApp and calls if you don&apos;t reply. Save both numbers so you know it&apos;s us.</p>
              <div className="rounded-row bg-surface p-4">
                <p className="flex items-center gap-2 text-[13px] text-mute">
                  <MessageCircle size={16} /> Payad on WhatsApp
                </p>
                <p className="mt-1 text-[20px] font-semibold num">{PAYAD_WHATSAPP}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="secondary" icon={<UserPlus size={16} />} onClick={() => downloadVcard("Payad", PAYAD_WHATSAPP)}>
                    Save contact
                  </Button>
                  <Button
                    onClick={() => {
                      window.open(`https://wa.me/${PAYAD_WHATSAPP.replace(/\D/g, "")}?text=hi`, "_blank");
                      setTimeout(() => setWa(true), 2500);
                    }}
                  >
                    Open WhatsApp
                  </Button>
                </div>
                <div className="mt-3">
                  <Status ok={wa} waiting="Waiting for your hi" done="Connected" />
                </div>
              </div>
              <div className="rounded-row bg-surface p-4">
                <p className="flex items-center gap-2 text-[13px] text-mute">
                  <Phone size={16} /> Payad calls from
                </p>
                <p className="mt-1 text-[20px] font-semibold num">{PAYAD_CALLS}</p>
                <Button variant="secondary" className="mt-3" block icon={<UserPlus size={16} />} onClick={() => downloadVcard("Payad Calls", PAYAD_CALLS)}>
                  Save contact
                </Button>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="mt-2 space-y-2">
              <p className="mb-1 text-[15px] text-mute">Optional. Upload last month&apos;s statement (PDF or Excel) for each account so your history starts full.</p>
              {accounts.map((a) => {
                const done = uploads.includes(a.id);
                return (
                  <label key={a.id} className={cx("flex cursor-pointer items-center gap-3 rounded-row border border-dashed p-3", done ? "border-accent/40 bg-accent/5" : "border-line bg-surface")}>
                    <BankMark bankId={a.bankId} />
                    <div className="flex-1">
                      <p className="text-[15px]">
                        {bankById(a.bankId)?.name} •••• {a.last4}
                      </p>
                      <p className="text-[13px] text-mute">{done ? "Uploaded. We'll read it shortly." : "Drop or choose a PDF or Excel file"}</p>
                    </div>
                    {done ? <Check className="text-accent" size={20} /> : <FileUp className="text-mute" size={20} />}
                    <input
                      type="file"
                      accept=".pdf,.xls,.xlsx,.csv"
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          setUploads((u) => [...u, a.id]);
                          actions.uploadStatement(a.id, "2026-11");
                        }
                      }}
                    />
                  </label>
                );
              })}
            </div>
          )}

          <div className="flex-1" />
          <div className="sticky bottom-0 mt-6 flex gap-2 bg-bg pb-[calc(12px+env(safe-area-inset-bottom))] pt-3">
            {(step === 2 || step === 7) && (
              <Button variant="ghost" onClick={next}>
                Skip
              </Button>
            )}
            <Button block size="lg" onClick={next} disabled={step === 0 && (!biz.trim() || !me.trim())}>
              {step === 7 ? "Finish" : "Next"}
            </Button>
          </div>
        </motion.section>
      </AnimatePresence>

      <Sheet open={addAcc} onClose={() => setAddAcc(false)} title="Add account" full>
        <AccountForm
          onSave={(a) => {
            actions.addAccount(a);
            setAddAcc(false);
          }}
        />
      </Sheet>
      <Sheet open={addRec} onClose={() => setAddRec(false)} title="Add recipient" full>
        <RecipientForm
          onSave={(r) => {
            actions.addRecipient(r);
            setAddRec(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}
