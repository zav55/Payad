import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";

export function LegalPage({ title, points }: { title: string; points: string[] }) {
  return (
    <Screen nav={false}>
      <ScreenHeader back title={title} />
      <p className="rounded-row border border-warn/30 bg-warn/10 p-3 text-[13px] text-warn">Draft for review. Final text comes before launch.</p>
      <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink/90">
        {points.map((p) => (
          <li key={p}>• {p}</li>
        ))}
      </ul>
    </Screen>
  );
}
