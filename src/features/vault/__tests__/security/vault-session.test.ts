import { createVaultSession } from "@/features/vault/security/vault-session";

describe("vault session", () => {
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
