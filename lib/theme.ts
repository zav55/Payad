"use client";

import { useCallback, useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme-script";

/**
 * Appearance: follow the phone (system), or always light, or always dark.
 * Stored on this device only. It is a display preference, not business data,
 * so it is not saved to the account or the audit log.
 */
export type Theme = "system" | "light" | "dark";

declare global {
  interface Window {
    __payadApplyTheme?: () => void;
  }
}

const listeners = new Set<() => void>();

function read(): Theme {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) {
      window.__payadApplyTheme?.();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as Theme);

  const setTheme = useCallback((next: Theme) => {
    const commit = () => {
      try {
        if (next === "system") localStorage.removeItem(THEME_KEY);
        else localStorage.setItem(THEME_KEY, next);
      } catch {
        /* storage blocked: the theme stays on the phone setting */
      }
      window.__payadApplyTheme?.();
      listeners.forEach((l) => l());
    };
    // Cross-fade the colour change where the browser supports it and motion is allowed.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!calm && doc.startViewTransition) doc.startViewTransition(commit);
    else commit();
  }, []);

  return { theme, setTheme };
}
