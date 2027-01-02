import { useSyncExternalStore } from "react";

// The server's check_request function refuses a blocked person with this status.
const ACCESS_PAUSED_STATUS = 451;

const listeners = new Set<() => void>();
let isUnreachable = false;
let isPaused = false;

const notify = () => listeners.forEach((listener) => listener());

function setUnreachable(next: boolean) {
  if (next === isUnreachable) return;
  isUnreachable = next;
  notify();
}

export function setAccessPaused(next: boolean) {
  if (next === isPaused) return;
  isPaused = next;
  notify();
}

export const isDataRequest = (input: RequestInfo | URL) =>
  (input instanceof Request ? input.url : String(input)).includes("/rest/v1/");

/** Notes whether the server could be reached. A request it refuses still reached it. */
export const trackedFetch: typeof fetch = async (input, init) => {
  try {
    const response = await fetch(input, init);
    setUnreachable(false);
    if (isDataRequest(input)) setAccessPaused(response.status === ACCESS_PAUSED_STATUS);
    return response;
  } catch (error) {
    if (!init?.signal?.aborted) setUnreachable(true);
    throw error;
  }
};

export const isOffline = () => isUnreachable;
export const isAccessPaused = () => isPaused;

export function subscribeToConnection(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useIsOffline() {
  return useSyncExternalStore(subscribeToConnection, isOffline);
}

export function useIsAccessPaused() {
  return useSyncExternalStore(subscribeToConnection, isAccessPaused);
}
