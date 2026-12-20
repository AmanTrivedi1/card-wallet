import type { InviteTarget } from "@/features/split/invitations/invitations.schemas";

export const INVITE_PREFIX = "cardwallet://join/";

export function parseInviteLink(text: string) {
  const match = /^cardwallet:\/\/join\/([0-9a-f]{64})$/i.exec(text.trim());
  return match?.[1]?.toLowerCase();
}

// Hold the link only in memory across login and vault unlock, outside route params and query keys.
let sequence = 0;
let pending: (InviteTarget & { sequence: number }) | null = null;
const listeners = new Set<() => void>();

export function observeInvite(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function currentInvite() {
  return pending;
}

export function showInvite(target: InviteTarget | null) {
  pending = target ? { ...target, sequence: ++sequence } : null;
  listeners.forEach((listener) => listener());
}
