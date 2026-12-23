import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";
import type { VaultContextValue } from "@/features/vault/hooks/use-vault";
import { VaultProvider } from "@/features/vault/providers/vault-provider";
import {
  fetchVault,
  insertVault,
  updateVaultPassphrase,
} from "@/features/vault/services/vault.service";
import {
  createKdfParams,
  deriveKeyFromPassphrase,
  deriveKeyFromRecoveryKey,
  encodeKey,
  generateRecoveryKey,
  generateVaultKey,
  KDF_ID,
  unwrapKey,
  wrapKey,
} from "@/features/vault/security/vault-crypto";

let mockHasLoaded = 0;
const mockUnlock = jest.fn((_token: symbol, _key: Uint8Array) => true);
const mockLoaded: Record<string, unknown> = {
  userId: "me",
  attempt: 0,
  token: Symbol("test"),
  vault: null,
};

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({ session: { user: { id: "me" } } }),
}));
jest.mock("@/features/vault/services/vault.service", () => ({
  fetchVault: jest.fn(),
  insertVault: jest.fn(),
  updateVaultPassphrase: jest.fn(),
}));
jest.mock("@/features/vault/security/vault-session", () => ({
  createVaultSession: () => ({ isCurrent: () => true, unlock: mockUnlock }),
}));
jest.mock("@/features/vault/security/vault-key-storage", () => ({
  canUseBiometricUnlock: () => false,
  storeBiometricKey: async () => false,
}));
// Exercise vault creation without mounting native screens.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useCallback: (callback: unknown) => callback,
  useEffect: jest.fn(),
  useLayoutEffect: jest.fn(),
  useRef: (current: unknown) => ({ current }),
  // The provider's first state is the loaded vault. The others keep their initial values.
  useState: (value: unknown) => [
    value === null && !mockHasLoaded++ ? mockLoaded : value,
    jest.fn(),
  ],
}));

function openProvider(vault: unknown = null) {
  mockHasLoaded = 0;
  mockLoaded.vault = vault;
  const provider = VaultProvider({ children: null }) as { props: { value: VaultContextValue } };
  return provider.props.value;
}

beforeEach(() => jest.clearAllMocks());

it("unlocks with the right passphrase only", async () => {
  const vaultKey = generateVaultKey();
  const kdfParams = createKdfParams();
  const wrappedVaultKey = wrapKey(await deriveKeyFromPassphrase("right one", kdfParams), vaultKey);
  const { unlockWithPassphrase } = openProvider({ kdf: KDF_ID, kdfParams, wrappedVaultKey });

  await expect(unlockWithPassphrase("wrong one")).resolves.toEqual({
    ok: false,
    error: VAULT_ERROR_MESSAGES.wrongPassphrase,
  });
  expect(mockUnlock).not.toHaveBeenCalled();
  await expect(unlockWithPassphrase("right one")).resolves.toEqual({ ok: true });
  expect(encodeKey(mockUnlock.mock.calls[0][1])).toBe(encodeKey(vaultKey));
});

it("keeps the same vault key when the recovery key sets a new passphrase", async () => {
  const vaultKey = generateVaultKey();
  const recoveryKey = generateRecoveryKey();
  const recoveryWrappedVaultKey = wrapKey(deriveKeyFromRecoveryKey(recoveryKey), vaultKey);
  const { checkRecoveryKey, resetPassphrase } = openProvider({ recoveryWrappedVaultKey });
  (updateVaultPassphrase as jest.Mock).mockResolvedValue({});

  expect(checkRecoveryKey(generateRecoveryKey()).ok).toBe(false);
  expect(checkRecoveryKey(recoveryKey)).toEqual({ ok: true });
  await expect(resetPassphrase(recoveryKey, "new passphrase")).resolves.toEqual({ ok: true });
  expect(encodeKey(mockUnlock.mock.calls[0][1])).toBe(encodeKey(vaultKey));
  const { kdfParams, wrappedVaultKey } = (updateVaultPassphrase as jest.Mock).mock.calls[0][0];
  const newKey = await deriveKeyFromPassphrase("new passphrase", kdfParams);
  expect(encodeKey(unwrapKey(newKey, wrappedVaultKey))).toBe(encodeKey(vaultKey));
});

it("finishes a vault whose first save lost its answer", async () => {
  const recoveryKey = generateRecoveryKey();
  const savedKey = generateVaultKey();
  const recoveryWrappedVaultKey = wrapKey(deriveKeyFromRecoveryKey(recoveryKey), savedKey);
  (insertVault as jest.Mock).mockRejectedValue(new Error("duplicate"));
  (updateVaultPassphrase as jest.Mock).mockResolvedValue({});
  const { createVault } = openProvider();

  (fetchVault as jest.Mock).mockResolvedValueOnce(null);
  expect((await createVault("a passphrase", recoveryKey)).ok).toBe(false);
  expect(mockUnlock).not.toHaveBeenCalled();

  (fetchVault as jest.Mock).mockResolvedValue({ recoveryWrappedVaultKey });
  expect((await createVault("a passphrase", generateRecoveryKey())).ok).toBe(false);
  expect(updateVaultPassphrase).not.toHaveBeenCalled();

  expect(await createVault("a passphrase", recoveryKey)).toEqual({ ok: true });
  expect(encodeKey(mockUnlock.mock.calls[0][1])).toBe(encodeKey(savedKey));
  expect(updateVaultPassphrase).toHaveBeenCalledTimes(1);
});
