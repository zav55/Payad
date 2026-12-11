export function EmptyState({ icon, title, body, action }: { icon?: React.ReactNode; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {icon && <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-surface text-mute">{icon}</div>}
      <p className="text-[17px] font-semibold">{title}</p>
      {body && <p className="mt-1.5 max-w-[280px] text-[14px] text-mute">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
