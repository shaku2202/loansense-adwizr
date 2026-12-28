"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGE_EVENT = "loansense-storage";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

/** State kept in sessionStorage, so it survives page changes but not closing the tab. */
export function useStoredState<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => window.sessionStorage.getItem(key),
    () => null,
  );

  const value = useMemo<T>(() => {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);

  const setValue = useCallback(
    (next: T | null) => {
      if (next === null) window.sessionStorage.removeItem(key);
      else window.sessionStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [key],
  );

  return [value, setValue] as const;
}

/** Forgets everything kept for the current tab, so the next user starts clean. */
export function clearStoredState() {
  window.sessionStorage.clear();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const noSubscription = () => () => {};

/** False during server rendering and hydration, when stored values cannot be read yet. */
export const useIsBrowserReady = () => useSyncExternalStore(noSubscription, () => true, () => false);
