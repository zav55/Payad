"use client";

import {
  Bell, Briefcase, Building2, CalendarClock, ChevronRight, Clock, CreditCard, Download, FileText, Fingerprint, HelpCircle, Info, KeyRound, Languages, ListChecks, Lock, LogOut,
  Mail, MessageCircle, Moon, SunMoon, Phone, PhoneCall, Plus, ShieldCheck, Smartphone, Snowflake, Trash2, User, UserPlus, Users, Wallet, Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PasskeyList } from "@/components/auth/PasskeyList";
import { TotpSetup } from "@/components/auth/TotpSetup";
import { MODES } from "@/components/nav/Switcher";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CopyButton } from "@/components/ui/CopyButton";
import { ClockPicker } from "@/components/ui/InlinePicker";
import { ExpandRow, Group, Row } from "@/components/ui/Row";
import { inputCls, Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { Toggle } from "@/components/ui/Toggle";
import { cx } from "@/components/ui/cx";
import { cell, downloadText, historyCsv } from "@/lib/csv";
import { addDays, fmtDate, fmtTime, rs } from "@/lib/format";
import { describeSchedule } from "@/lib/schedule";
import { FORWARD_ADDRESS, OWNER, PAYAD_CALLS, PAYAD_WHATSAPP, TODAY } from "@/lib/sample-data";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { type Theme, useTheme } from "@/lib/theme";

// The database caps the review limit at Rs 100,000 (non-negotiable 4).
const THRESHOLDS = [25000, 50000, 75000, 100000];

const FAQ = [
  ["Can Payad send money from my account?", "No. Payad never sends money and never logs in to your bank. You send every payment yourself from your bank app, with your own OTP."],
  ["Does Payad see my balance?", "No. We only see what you tell us, the alerts you forward and the statements you upload."],
  ["What if I don't answer the reminder?", "We call you. If you still don't answer, the payment shows as Missed. Nothing happens on its own."],
  ["Why is a new recipient locked for 24 hours?", "If someone gets into your phone and adds their own account, the lock gives you a day to notice the email alert and stop it."],
];

export default function Settings() {
  const router = useRouter();
  const { state, actions, requestReauth, toast, recipient, account } = useStore();
  const s = state.settings;
  const { theme, setTheme } = useTheme();
  const auth = useAuth();
  const real = auth.status === "in";
  const [realTotp, setRealTotp] = useState<boolean | null>(null);
  const totpOn = real ? !!realTotp : s.totpSet;
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const [email, setEmail] = useState(s.email);
  const [bizName, setBizName] = useState("");
  const [invite, setInvite] = useState("");
  const [totp, setTotp] = useState("");
  useEffect(() => {
    if (!real) return;
    supabase()
      .auth.mfa.listFactors()
      .then(({ data }) => setRealTotp(!!data?.totp.length));
  }, [real, sheet]);
  const tog = (k: string) => setOpen(open === k ? null : k);
  const close = () => setSheet(null);
  const owner = state.businesses.find((b) => b.id === state.businessId);

  const changeMode = async (m: (typeof MODES)[number]["value"]) => {
    if (state.mode === "paused" && m !== "paused") {
      const ok = await requestReauth("Unfreeze reminders and calls");
      if (!ok) return;
    }
    actions.setMode(m);
  };

  return (
    <Screen>
      <ScreenHeader title="Settings" large />

      <button onClick={() => setSheet("profile")} className="mt-2 flex w-full items-center gap-3 rounded-card bg-surface p-4 text-left">
        <Avatar name={OWNER.name} size={56} />
        <div className="flex-1">
          <p className="text-[18px] font-semibold">{OWNER.name}</p>
          <p className="text-[13px] text-mute">
            {owner?.name} · Owner
          </p>
        </div>
        <ChevronRight size={18} className="text-mute" />
      </button>

      {/* Profile */}
      <Group title="Profile" className="mt-6">
        <Row icon={<User size={18} />} label="Name" value={OWNER.name} />
        <Row icon={<Building2 size={18} />} label="Business name" value={owner?.name} />
        <Row icon={<Phone size={18} />} label="Phone" value={OWNER.phone} right={<Lock size={14} className="text-mute" />} />
        <Row icon={<Mail size={18} />} label="Email" value={s.email} chevron onClick={() => setSheet("email")} />
        <div id="businesses" />
        <Row icon={<Briefcase size={18} />} label="Businesses" value={`${state.businesses.filter((b) => b.kind === "business").length} + personal`} chevron onClick={() => setSheet("businesses")} />
      </Group>

      {/* Appearance: this device only */}
      <Group title="Appearance" className="mt-6">
        <div className="rounded-row bg-surface p-3">
          <p className="mb-2 flex items-center gap-2 px-1 text-[15px]">
            <SunMoon size={18} className="text-mute" /> Theme
          </p>
          <Segmented<Theme>
            value={theme}
            onChange={setTheme}
            options={[{ value: "system", label: "Automatic" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
          />
          <p className="mt-2 px-1 text-[13px] text-mute">Automatic follows your phone. This choice is saved on this phone only.</p>
        </div>
      </Group>

      {/* Agent */}
      <Group title="Payad agent" className="mt-6">
        <div className="rounded-row bg-surface p-3">
          <p className="mb-2 flex items-center gap-2 px-1 text-[15px]">
            <Zap size={18} className="text-mute" /> Agent mode
          </p>
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <button key={m.value} onClick={() => changeMode(m.value)} aria-pressed={state.mode === m.value} className={cx("rounded-2xl border p-2.5 text-left", state.mode === m.value ? "border-accent bg-surface-2" : "border-line")}>
                <span className="mb-1 block h-2.5 w-2.5 rounded-full" style={{ background: m.color }} />
                <span className="block text-[14px] font-medium">{m.label}</span>
                <span className="block text-[11px] leading-tight text-mute">{m.sub}</span>
              </button>
            ))}
          </div>
        </div>
        <ExpandRow icon={<Clock size={18} />} label="Default reminder time" value={fmtTime(s.defaultReminder)} open={open === "rem"} onToggle={() => tog("rem")}>
          <ClockPicker value={s.defaultReminder} onChange={(v) => actions.updateSettings({ defaultReminder: v })} />
        </ExpandRow>
        <Row icon={<Bell size={18} />} label="Heads-up day before" right={<Toggle label="Heads-up day before" on={s.headsUp} onChange={(v) => actions.updateSettings({ headsUp: v }, `Turned ${v ? "on" : "off"} day-before heads-up`)} />} />
        {s.headsUp && (
          <ExpandRow icon={<CalendarClock size={18} />} label="Heads-up time" value={fmtTime(s.headsUpTime)} open={open === "hu"} onToggle={() => tog("hu")}>
            <ClockPicker value={s.headsUpTime} onChange={(v) => actions.updateSettings({ headsUpTime: v })} />
          </ExpandRow>
        )}
        <Row icon={<PhoneCall size={18} />} label="Call if no reply" right={<Toggle label="Call if no reply" on={s.callIfNoReply} onChange={(v) => actions.updateSettings({ callIfNoReply: v }, `Turned ${v ? "on" : "off"} calls`)} />} />
        {s.callIfNoReply && (
          <div className="space-y-3 rounded-row bg-surface p-4">
            <div>
              <p className="mb-2 text-[13px] text-mute">Wait before calling</p>
              <Segmented value={String(s.callWait)} onChange={(v) => actions.updateSettings({ callWait: Number(v) as 15 | 30 | 60 })} options={[{ value: "15", label: "15 min" }, { value: "30", label: "30 min" }, { value: "60", label: "60 min" }]} />
            </div>
            <div>
              <p className="mb-2 text-[13px] text-mute">Tries</p>
              <Segmented value={String(s.callTries)} onChange={(v) => actions.updateSettings({ callTries: Number(v) as 1 | 2 })} options={[{ value: "1", label: "1 call" }, { value: "2", label: "2 calls" }]} />
            </div>
          </div>
        )}
        <ExpandRow icon={<Moon size={18} />} label="Quiet hours" value={`${fmtTime(s.quietFrom)} to ${fmtTime(s.quietTo)}`} open={open === "quiet"} onToggle={() => tog("quiet")}>
          <p className="mb-2 px-1 text-[13px] text-mute">No calls from</p>
          <ClockPicker value={s.quietFrom} onChange={(v) => actions.updateSettings({ quietFrom: v })} />
          <p className="mb-2 mt-3 px-1 text-[13px] text-mute">until</p>
          <ClockPicker value={s.quietTo} onChange={(v) => actions.updateSettings({ quietTo: v })} />
        </ExpandRow>
        <div className="rounded-row bg-surface p-3">
          <p className="mb-2 flex items-center gap-2 px-1 text-[15px]">
            <Languages size={18} className="text-mute" /> Language for WhatsApp and calls
          </p>
          <Segmented value={s.voiceLang} onChange={(v) => actions.updateSettings({ voiceLang: v }, `Changed WhatsApp and call language to ${v === "ur" ? "Urdu" : "English"}`)} options={[{ value: "ur", label: "اردو" }, { value: "en", label: "English" }]} />
        </div>
      </Group>

      {/* Safety */}
      <div id="safety" />
      <Group title="Safety" className="mt-6">
        <Row
          icon={<ShieldCheck size={18} />}
          label="High-value review"
          sub={s.pendingThreshold ? `Changes to ${rs(s.pendingThreshold.value)} on ${fmtDate(s.pendingThreshold.from)}` : "Fingerprint before any payment over this"}
          value={rs(s.threshold)}
          chevron
          onClick={() => setSheet("threshold")}
        />
        <Row icon={<Lock size={18} />} label="New recipient lock" value="24 hours" sub="Fixed. Protects you if someone gets into your phone." />
        <Row icon={<Smartphone size={18} />} label="Passkeys and devices" value={real ? undefined : `${state.devices.length}`} chevron onClick={() => setSheet("devices")} />
        <Row icon={<KeyRound size={18} />} label="Authenticator app" value={totpOn ? <span className="text-ok">On</span> : <span className="text-warn">Not set up</span>} chevron onClick={() => setSheet("totp")} />
        <Button block variant="danger" size="lg" icon={<Snowflake size={18} />} onClick={() => (state.mode === "paused" ? actions.unfreeze() : setSheet("freeze"))}>
          {state.mode === "paused" ? "Unfreeze" : "Freeze everything"}
        </Button>
        <Button
          block
          variant="secondary"
          icon={<LogOut size={18} />}
          onClick={async () => {
            if (real) await auth.signOut();
            else auth.leaveDemo();
            router.replace("/sign-in");
          }}
        >
          {real ? "Sign out" : "Leave sample data and sign in"}
        </Button>
      </Group>

      {/* Connections */}
      <Group title="Connections" className="mt-6">
        <Row icon={<MessageCircle size={18} />} label="WhatsApp" sub={PAYAD_WHATSAPP} right={<Chip tone="ok">Connected</Chip>} />
        <Button
          block
          variant="secondary"
          onClick={() => {
            window.open(`https://wa.me/${PAYAD_WHATSAPP.replace(/\D/g, "")}?text=hi`, "_blank");
            actions.logEvent("edit", "Reconnected WhatsApp");
          }}
        >
          Reconnect WhatsApp
        </Button>
        <Row icon={<Phone size={18} />} label="Calls" sub={PAYAD_CALLS} right={<Button size="sm" variant="secondary" onClick={() => toast("Test call: Payad will ring you in a moment (once calls are live)")}>Test call</Button>} />
        <div className="rounded-row bg-surface p-4">
          <p className="flex items-center gap-2 text-[15px]">
            <Mail size={18} className="text-mute" /> Bank alert forwarding
          </p>
          <p className="mt-2 break-all text-[15px] font-medium">{FORWARD_ADDRESS}</p>
          <p className="text-[13px] text-mute">Last email received 2h ago (Meezan Bank)</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <CopyButton text={FORWARD_ADDRESS} label="Copy" />
            <Button
              variant="secondary"
              className="!h-12 !rounded-2xl"
              onClick={() => {
                localStorage.setItem("payad.setupStep", "5");
                router.push("/setup");
              }}
            >
              Setup guide
            </Button>
          </div>
        </div>
      </Group>

      {/* Team */}
      <Group title="Team" className="mt-6">
        {state.members.map((m) => (
          <Row
            key={m.id}
            icon={<Avatar name={m.name} size={32} />}
            label={m.name}
            sub={`${m.role === "owner" ? "Owner" : "Accountant · view-only"} · ${m.phone}`}
            right={
              m.role !== "owner" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="!text-danger"
                  onClick={async () => {
                    if (await requestReauth(`Remove ${m.name}`)) actions.removeMember(m.id);
                  }}
                >
                  Remove
                </Button>
              )
            }
          />
        ))}
        <Button block variant="secondary" icon={<UserPlus size={16} />} onClick={() => setSheet("invite")}>
          Invite accountant
        </Button>
      </Group>

      {/* Activity, plan, data, help */}
      <Group title="More" className="mt-6">
        <Row icon={<ListChecks size={18} />} label="Activity log" sub="Everything done in Payad, who and when" chevron onClick={() => router.push("/settings/activity")} />
        <Row icon={<CreditCard size={18} />} label="Plan and billing" value="Business" chevron onClick={() => setSheet("plan")} />
        <Row
          icon={<Download size={18} />}
          label="Export everything"
          sub="CSV files of your history and payments"
          chevron
          onClick={() => {
            downloadText("payad-history.csv", historyCsv(state.history, recipient, account));
            const rules = ["Recipient,Amount (PKR),Schedule,From account,Reminder,Status", ...state.rules.map((r) => [recipient(r.recipientId)?.name, r.amount, describeSchedule(r.schedule), `****${account(r.accountId)?.last4}`, r.reminderTime, r.status].map(cell).join(","))].join("\n");
            setTimeout(() => downloadText("payad-payments.csv", rules), 300);
            actions.logEvent("create", "Exported all data");
            toast("2 CSV files downloaded", "ok");
          }}
        />
        <Row icon={<Trash2 size={18} />} label="Delete my account" danger chevron onClick={() => setSheet("delete")} />
      </Group>

      <Group title="Help" className="mt-6">
        <Row icon={<MessageCircle size={18} />} label="WhatsApp support" chevron onClick={() => window.open(`https://wa.me/${PAYAD_WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent("I need help with Payad")}`, "_blank")} />
        <Row icon={<HelpCircle size={18} />} label="FAQ" chevron onClick={() => setSheet("faq")} />
        <Row icon={<FileText size={18} />} label="Privacy policy" chevron onClick={() => router.push("/privacy")} />
        <Row icon={<FileText size={18} />} label="Terms" chevron onClick={() => router.push("/terms")} />
        <Row icon={<Info size={18} />} label="App version" value="0.1.0 (preview)" />
        <Row icon={<Wallet size={18} />} label="System screens (preview)" chevron onClick={() => router.push("/system")} />
      </Group>

      {/* ---------- sheets ---------- */}
      <Sheet open={sheet === "profile"} onClose={close} title="Profile">
        <div className="space-y-2 pb-2">
          <Row label="Name" value={OWNER.name} />
          <Row label="Phone" value={OWNER.phone} sub="Your phone number can't be changed here. Ask support." />
          <Row label="Email" value={s.email} />
        </div>
      </Sheet>

      <Sheet open={sheet === "email"} onClose={close} title="Email for safety alerts">
        <p className="mb-3 text-center text-[14px] text-mute">We email you when a recipient is added, a rule changes, a big payment is reviewed or a new device signs in.</p>
        <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button
          block
          className="mt-3"
          disabled={!/^\S+@\S+\.\S+$/.test(email)}
          onClick={async () => {
            if (!(await requestReauth("Change your safety email"))) return;
            actions.updateSettings({ email }, `Changed safety email to ${email}`);
            close();
          }}
        >
          Save
        </Button>
      </Sheet>

      <Sheet open={sheet === "businesses"} onClose={close} title="Businesses">
        <div className="space-y-2 pb-2">
          {state.businesses.map((b) => (
            <Row key={b.id} icon={<Avatar name={b.kind === "personal" ? OWNER.name : b.name} size={32} />} label={b.name} value={b.id === state.businessId ? "Current" : ""} onClick={() => actions.setBusiness(b.id)} />
          ))}
          <div className="flex gap-2 pt-2">
            <input className={inputCls} placeholder="New business name" value={bizName} onChange={(e) => setBizName(e.target.value)} />
            <Button
              disabled={!bizName.trim()}
              icon={<Plus size={16} />}
              onClick={() => {
                actions.addBusiness(bizName.trim());
                setBizName("");
                toast("Business added", "ok");
              }}
            >
              Add
            </Button>
          </div>
          <p className="px-1 text-[12px] text-mute">Long-press your photo on Home to switch between them.</p>
        </div>
      </Sheet>

      <Sheet open={sheet === "threshold"} onClose={close} title="High-value review">
        <p className="mb-4 text-center text-[14px] text-mute">Payments over this need your fingerprint in the app, even if you said Yes on WhatsApp or a call. Lowering it applies now. Raising it needs your fingerprint and applies after 24 hours.</p>
        <div className="grid grid-cols-3 gap-2 pb-2">
          {THRESHOLDS.map((v) => (
            <button
              key={v}
              onClick={async () => {
                if (v > s.threshold && !(await requestReauth(`Raise the limit to ${rs(v)}`))) return;
                actions.setThreshold(v);
                toast(v > s.threshold ? `Changes to ${rs(v)} in 24 hours` : `Limit is now ${rs(v)}`, "ok");
                close();
              }}
              className={cx("h-14 rounded-2xl border text-[14px] font-medium num", v === s.threshold ? "border-accent bg-surface-2" : "border-line bg-surface")}
            >
              {rs(v)}
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={sheet === "devices"} onClose={close} title="Passkeys and devices">
        {real ? <PasskeyList /> : <div className="space-y-2 pb-2">
          {state.devices.map((d) => (
            <Row
              key={d.id}
              icon={<Fingerprint size={18} />}
              label={d.name}
              sub={d.current ? "This device" : `Added ${fmtDate(d.addedAt)}`}
              right={
                !d.current && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="!text-danger"
                    onClick={async () => {
                      if (await requestReauth(`Remove ${d.name}`)) {
                        actions.removeDevice(d.id);
                        toast("Device removed", "ok");
                      }
                    }}
                  >
                    Remove device
                  </Button>
                )
              }
            />
          ))}
        </div>}
      </Sheet>

      <Sheet open={sheet === "totp"} onClose={close} title="Authenticator app">
        {real ? <RealTotp on={!!realTotp} onDone={() => { toast("Authenticator app is on", "ok"); close(); }} /> : <>
        <p className="mb-3 text-center text-[14px] text-mute">{s.totpSet ? "Your authenticator app is set up. Reset it if you changed phones." : "Add Payad to Google or Microsoft Authenticator, then enter the 6-digit code."}</p>
        <p className="mx-auto mb-3 w-fit rounded-full bg-surface px-3 py-1 text-[13px] text-mute num">Key: JBSW Y3DP EHPK 3PXP</p>
        <input className={inputCls + " text-center tracking-[0.5em] num"} inputMode="numeric" maxLength={6} placeholder="000000" value={totp} onChange={(e) => setTotp(e.target.value.replace(/\D/g, ""))} />
        <Button
          block
          className="mt-3"
          disabled={totp.length < 6}
          onClick={async () => {
            if (!(await requestReauth(s.totpSet ? "Reset your authenticator app" : "Set up your authenticator app"))) return;
            actions.updateSettings({ totpSet: true }, s.totpSet ? "Reset authenticator app" : "Set up authenticator app");
            setTotp("");
            toast("Authenticator app is on", "ok");
            close();
          }}
        >
          {s.totpSet ? "Reset" : "Turn on"}
        </Button>
      </>}
      </Sheet>

      <Sheet open={sheet === "freeze"} onClose={close} title="Freeze everything?">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 grid h-16 w-16 place-items-center rounded-full bg-danger/15 text-danger">
            <Snowflake size={30} />
          </div>
          <p className="text-[15px] text-mute">Every payment and reminder pauses: no WhatsApp, no calls, no drafts. Use this if your phone is lost or something looks wrong. Unfreezing needs your fingerprint.</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 pb-2">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              actions.freeze();
              close();
            }}
          >
            Freeze
          </Button>
        </div>
      </Sheet>

      <Sheet open={sheet === "invite"} onClose={close} title="Invite accountant">
        <p className="mb-3 text-center text-[14px] text-mute">Your accountant can see history and export it. They can&apos;t add recipients, change payments or approve anything.</p>
        <div className="flex h-12 items-center rounded-row border border-line bg-surface">
          <span className="px-4 text-mute num">+92</span>
          <input className="h-full flex-1 bg-transparent pr-4 text-[16px] outline-none num" inputMode="tel" placeholder="321 7654321" value={invite} onChange={(e) => setInvite(e.target.value)} />
        </div>
        <Button
          block
          className="mt-3"
          disabled={invite.replace(/\D/g, "").length < 10}
          icon={<Users size={16} />}
          onClick={async () => {
            if (!(await requestReauth("Invite an accountant"))) return;
            actions.inviteAccountant(`+92 ${invite}`);
            setInvite("");
            toast("Invite sent on WhatsApp", "ok");
            close();
          }}
        >
          Send invite
        </Button>
      </Sheet>

      <Sheet open={sheet === "plan"} onClose={close} title="Plan and billing">
        <div className="space-y-2 pb-2">
          <div className="card rounded-card p-4">
            <p className="text-[13px] text-mute">Current plan</p>
            <p className="text-[22px] font-bold">Business</p>
            <p className="text-[14px] text-mute">All accounts, AI calls, Rs 1 lakh review, bills, 1 extra seat</p>
            <p className="mt-2 text-[20px] font-semibold num">Rs 9,999 / month</p>
          </div>
          <Row label="Next charge" value={fmtDate(addDays(TODAY, 21))} />
          <Row label="Invoice · November 2026" value="Rs 9,999" chevron onClick={() => toast("Invoices download once billing is live")} />
          <Row label="Invoice · October 2026" value="Rs 9,999" chevron onClick={() => toast("Invoices download once billing is live")} />
          <Button block variant="secondary" onClick={() => window.open(`https://wa.me/${PAYAD_WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent("I'd like to change my Payad plan")}`, "_blank")}>
            Change plan
          </Button>
        </div>
      </Sheet>

      <Sheet open={sheet === "delete"} onClose={close} title="Delete my account?">
        <ul className="space-y-2 text-[14px] text-mute">
          <li>• Reminders and calls stop now.</li>
          <li>• Your data is deleted after 7 days. Sign in before then to cancel.</li>
          <li>• Export your history first if your accountant needs it.</li>
          <li>• Nothing changes in your bank accounts.</li>
        </ul>
        <Button
          block
          variant="danger"
          className="mt-5"
          icon={<Fingerprint size={18} />}
          onClick={async () => {
            if (!(await requestReauth("Delete your Payad account"))) return;
            actions.freeze();
            actions.logEvent("safety", `Asked to delete the account (deletes on ${fmtDate(addDays(TODAY, 7))})`);
            toast(`Account will be deleted on ${fmtDate(addDays(TODAY, 7))}`, "danger");
            close();
          }}
        >
          Confirm with fingerprint
        </Button>
      </Sheet>

      <Sheet open={sheet === "faq"} onClose={close} title="FAQ">
        <div className="space-y-3 pb-2">
          {FAQ.map(([q, a]) => (
            <div key={q} className="rounded-row bg-surface p-4">
              <p className="text-[15px] font-medium">{q}</p>
              <p className="mt-1 text-[14px] text-mute">{a}</p>
            </div>
          ))}
        </div>
      </Sheet>
    </Screen>
  );
}

/** Turns on the real authenticator app, or moves it to a new phone (the old one stops working). */
function RealTotp({ on, onDone }: { on: boolean; onDone: () => void }) {
  const { requestReauth } = useStore();
  const [setting, setSetting] = useState(false);
  if (setting)
    return (
      <TotpSetup
        onDone={async () => {
          const sb = supabase();
          const { data } = await sb.auth.mfa.listFactors();
          const newest = [...(data?.totp ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
          for (const f of data?.totp ?? []) if (f.id !== newest?.id) await sb.auth.mfa.unenroll({ factorId: f.id });
          onDone();
        }}
      />
    );
  return (
    <div className="pb-2 text-center">
      <p className="mb-4 text-[14px] text-mute">{on ? "Your authenticator app is on. Set it up again if you changed phones; the old one stops working." : "If you lose your phone, your email plus a code from Google or Microsoft Authenticator gets you back in."}</p>
      <Button block onClick={async () => (on ? (await requestReauth("Move your authenticator app")) && setSetting(true) : setSetting(true))}>
        {on ? "Set up on a new phone" : "Turn on"}
      </Button>
    </div>
  );
}
