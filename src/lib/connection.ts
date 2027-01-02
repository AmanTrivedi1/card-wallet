import { useSyncExternalStore } from "react";

export type AccessRefusal = "blocked" | "appPaused";

// The statuses the server's check_request function refuses with.
const REFUSALS: Partial<Record<number, AccessRefusal>> = { 451: "blocked", 418: "appPaused" };

const listeners = new Set<() => void>();
let isUnreachable = false;
let refusal: AccessRefusal | null = null;

const notify = () => listeners.forEach((listener) => listener());

function setUnreachable(next: boolean) {
  if (next === isUnreachable) return;
  isUnreachable = next;
  notify();
}

export function setAccessRefusal(next: AccessRefusal | null) {
  if (next === refusal) return;
  refusal = next;
  notify();
}

export const isDataRequest = (input: RequestInfo | URL) =>
  (input instanceof Request ? input.url : String(input)).includes("/rest/v1/");

/** Notes whether the server could be reached. A request it refuses still reached it. */
export const trackedFetch: typeof fetch = async (input, init) => {
  try {
    const response = await fetch(input, init);
    setUnreachable(false);
    if (isDataRequest(input)) setAccessRefusal(REFUSALS[response.status] ?? null);
    return response;
  } catch (error) {
    if (!init?.signal?.aborted) setUnreachable(true);
    throw error;
  }
};

export const isOffline = () => isUnreachable;
export const getAccessRefusal = () => refusal;

export function subscribeToConnection(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useIsOffline() {
  return useSyncExternalStore(subscribeToConnection, isOffline);
}

export function useAccessRefusal() {
  return useSyncExternalStore(subscribeToConnection, getAccessRefusal);
}
