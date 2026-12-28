import { readToken } from "./session";
import { clearStoredState } from "./storage";
import type { Application, Comparison, Eligibility, Explanation, SavedApplication, Session } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly field?: string) {
    super(message);
  }
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  field?: string;
  data: T;
}

async function call<T>(path: string, { body, signal }: { body?: unknown; signal?: AbortSignal } = {}) {
  const token = readToken();
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("We could not reach the server. Check your connection and try again.", 0);
  }

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;
  if (!payload?.success) {
    // An expired session is cleared here, and the login screen then takes over.
    if (response.status === 401 && token && !path.startsWith("/auth")) clearStoredState();
    throw new ApiError(payload?.message ?? "Something went wrong. Please try again.", response.status, payload?.field);
  }
  return payload.data;
}

export const api = {
  checkEligibility: (body: Application, signal?: AbortSignal) => call<Eligibility>("/loan/eligibility", { body, signal }),
  explain: (body: Application, signal?: AbortSignal) => call<Explanation>("/loan/explanation", { body, signal }),
  compare: (first: Application, second: Application) => call<Comparison>("/loan/compare", { body: { first, second } }),
  saveApplication: (body: Application) => call<{ applicationId: string }>("/loan/history", { body }),
  history: () => call<SavedApplication[]>("/loan/history"),
  allApplications: () => call<SavedApplication[]>("/loan/applications"),
  signup: (body: { name: string; email: string; password: string }) => call<Session>("/auth/signup", { body }),
  login: (body: { email: string; password: string }) => call<Session>("/auth/login", { body }),
};
