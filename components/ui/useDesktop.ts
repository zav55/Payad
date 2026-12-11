"use client";

import { useSyncExternalStore } from "react";

/** Matches Tailwind's lg breakpoint: computers and laptops get the sidebar and centred dialogs. */
const QUERY = "(min-width: 1024px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useDesktop() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
