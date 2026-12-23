import { AUTO_LOCK_AFTER_MS } from "@/features/vault/vault.constants";
import { createVaultSession } from "@/features/vault/security/vault-session";

describe("vault session", () => {
  it("counts background time even when the unlock finishes after leaving the app", () => {
    const session = createVaultSession();
    const token = session.reset();
    session.shouldLock("background", 0);
    session.unlock(token, new Uint8Array(32));
    session.shouldLock("background", 100);
    expect(session.shouldLock("active", AUTO_LOCK_AFTER_MS + 1)).toBe(true);
    expect(session.shouldLock("active", AUTO_LOCK_AFTER_MS + 2)).toBe(false);
  });

  it("keeps a short background trip unlocked", () => {
    const session = createVaultSession();
    session.unlock(session.reset(), new Uint8Array(32));
    session.shouldLock("background", 0);
    expect(session.shouldLock("active", AUTO_LOCK_AFTER_MS)).toBe(false);
  });

  it("wipes the active key and requires a fresh unlock after locking", () => {
    const session = createVaultSession();
    const token = session.reset();
    const key = new Uint8Array(32).fill(5);
    expect(session.unlock(token, key)).toBe(true);
    expect(session.getKey(token)).toBe(key);
    const next = session.reset();
    expect(key.every((byte) => byte === 0)).toBe(true);
    expect(() => session.getKey(token)).toThrow();
    expect(() => session.getKey(next)).toThrow();
  });

  it("rejects a delayed unlock and stale readers after an account switch or re-login", () => {
    const session = createVaultSession();
    const previous = session.reset();
    const next = session.reset();
    const key = new Uint8Array(32).fill(8);
    const stale = new Uint8Array(32).fill(3);
    expect(session.unlock(next, key)).toBe(true);
    expect(session.unlock(previous, stale)).toBe(false);
    expect(stale.every((byte) => byte === 0)).toBe(true);
    expect(() => session.getKey(previous)).toThrow();
    expect(session.getKey(next)).toBe(key);
  });
});
