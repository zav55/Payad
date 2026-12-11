"use client";

import { useEffect } from "react";
import { ErrorScreen } from "@/components/ErrorScreen";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Sentry hooks in here in phase 4.
    console.error(error);
  }, [error]);
  return <ErrorScreen onRetry={reset} />;
}
