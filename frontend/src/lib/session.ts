"use client";

import { useStoredState } from "./storage";
import type { Session } from "./types";

export const SESSION_KEY = "loansense.session";

export const useSession = () => useStoredState<Session | null>(SESSION_KEY, null);

export const readToken = () => {
  try {
    return (JSON.parse(window.sessionStorage.getItem(SESSION_KEY) ?? "null") as Session | null)?.token;
  } catch {
    return undefined;
  }
};
