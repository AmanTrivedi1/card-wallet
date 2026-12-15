/** A fresh token invalidates pending unlocks, even when the same user signs in again. */
export function createVaultSession() {
  let token = Symbol();
  let key: Uint8Array | null = null;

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

  return { reset, unlock, getKey, isCurrent: (owner: symbol) => owner === token };
}
