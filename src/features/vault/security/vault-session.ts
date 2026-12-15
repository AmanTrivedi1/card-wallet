import type { AppStateStatus } from "react-native";
import { AUTO_LOCK_AFTER_MS } from "@/features/vault/vault.constants";

/** A fresh token invalidates pending unlocks, even when the same user signs in again. */
export function createVaultSession() {
  let token = Symbol();
  let key: Uint8Array | null = null;

  let backgroundedAt: number | null = null;

  // An unlock can finish while backgrounded. Keep the original timestamp until resume.
  function shouldLock(state: AppStateStatus, now = Date.now()) {
    if (state === "background") backgroundedAt ??= now;
    if (state !== "active" || backgroundedAt === null) return false;
    const elapsed = now - backgroundedAt;
    backgroundedAt = null;
    return key !== null && elapsed > AUTO_LOCK_AFTER_MS;
  }

  function reset() {
    key?.fill(0);
    key = null;
    token = Symbol();
    return token;
  }

  function unlock(owner: symbol, value: Uint8Array) {
    if (owner !== token || key) {
      if (key !== value) value.fill(0);
      return false;
    }
    key = value;
    return true;
  }

  function getKey(owner: symbol | undefined) {
    if (owner !== token || !key) throw new Error("The vault is locked.");
    return key;
  }

  return { reset, unlock, getKey, shouldLock, isCurrent: (owner: symbol) => owner === token };
}
