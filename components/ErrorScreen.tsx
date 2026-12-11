"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Plain-words error with a Try again button. */
export function ErrorScreen({ title = "Something went wrong", body = "We couldn't load this. Your data is safe.", onRetry }: { title?: string; body?: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-[480px] flex-col items-center justify-center px-8 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-surface text-mute">
        <CloudOff size={28} strokeWidth={1.5} />
      </div>
      <h1 className="text-[20px] font-semibold">{title}</h1>
      <p className="mt-1.5 text-[15px] text-mute">{body}</p>
      {onRetry && (
        <Button className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
