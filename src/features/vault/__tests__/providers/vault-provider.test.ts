import type { VaultContextValue } from "@/features/vault/hooks/use-vault";
import { VaultProvider } from "@/features/vault/providers/vault-provider";
import {
  fetchVault,
  insertVault,
  updateVaultPassphrase,
} from "@/features/vault/services/vault.service";
import {
  deriveKeyFromRecoveryKey,
  encodeKey,
  generateRecoveryKey,
  generateVaultKey,
  wrapKey,
} from "@/features/vault/security/vault-crypto";

const mockUnlock = jest.fn((_token: symbol, _key: Uint8Array) => true);
const mockLoaded = { userId: "me", attempt: 0, token: Symbol("test"), vault: null };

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
  useState: jest
    .fn((value: unknown) => [value, jest.fn()])
    .mockImplementationOnce(() => [mockLoaded, jest.fn()]),
}));

it("finishes a vault whose first save lost its answer", async () => {
  const recoveryKey = generateRecoveryKey();
  const savedKey = generateVaultKey();
  const recoveryWrappedVaultKey = wrapKey(deriveKeyFromRecoveryKey(recoveryKey), savedKey);
  (insertVault as jest.Mock).mockRejectedValue(new Error("duplicate"));
  (updateVaultPassphrase as jest.Mock).mockResolvedValue({});
  const provider = VaultProvider({ children: null }) as { props: { value: VaultContextValue } };
  const { createVault } = provider.props.value;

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
