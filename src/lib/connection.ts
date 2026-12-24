import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let isUnreachable = false;

function setUnreachable(next: boolean) {
  if (next === isUnreachable) return;
  isUnreachable = next;
  listeners.forEach((listener) => listener());
}

/** Notes whether the server could be reached. A request it refuses still reached it. */
export const trackedFetch: typeof fetch = async (input, init) => {
  try {
    const response = await fetch(input, init);
    setUnreachable(false);
    return response;
  } catch (error) {
    if (!init?.signal?.aborted) setUnreachable(true);
    throw error;
  }
};

export const isOffline = () => isUnreachable;

export function subscribeToConnection(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useIsOffline() {
  return useSyncExternalStore(subscribeToConnection, isOffline);
}
