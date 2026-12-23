import { generateVaultKey } from "@/features/vault/security/vault-crypto";
import { useSetMerchantCategory } from "@/features/statements/hooks/use-merchant-preferences";
import {
  decryptMerchantPreferences,
  toMerchantPreferencesRow,
  writeMerchantPreferences,
} from "@/features/statements/services/merchant-preferences.service";

const mockKey = generateVaultKey();
let mockSaved: unknown;

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@/features/auth/hooks/use-auth", () => ({ useAuth: () => ({ user: { id: "me" } }) }));
jest.mock("@/features/vault/hooks/use-vault", () => ({
  useVault: () => ({ getVaultKey: () => mockKey }),
}));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ fetchQuery: async () => mockSaved, invalidateQueries: jest.fn() }),
}));
jest.mock("@/features/statements/services/merchant-preferences.service", () => ({
  ...jest.requireActual("@/features/statements/services/merchant-preferences.service"),
  writeMerchantPreferences: jest.fn(async () => ({ ok: true })),
}));

function saved(vaultKey: Uint8Array) {
  const row = toMerchantPreferencesRow(vaultKey, "me", { CAFE: "dining" });
  return {
    encrypted: { ciphertext: row.encrypted_payload, nonce: row.payload_nonce },
    revision: 1,
  };
}

it("adds to the saved list but never replaces one it cannot read", async () => {
  const setCategory = useSetMerchantCategory();
  mockSaved = saved(generateVaultKey());
  await expect(setCategory("SHOP", "shopping")).rejects.toThrow();
  expect(writeMerchantPreferences).not.toHaveBeenCalled();

  mockSaved = saved(mockKey);
  await setCategory("SHOP", "shopping");
  const [row] = jest.mocked(writeMerchantPreferences).mock.calls[0];
  const encrypted = { ciphertext: row.encrypted_payload, nonce: row.payload_nonce };
  expect(decryptMerchantPreferences(mockKey, { encrypted, revision: 2 })).toEqual({
    CAFE: "dining",
    SHOP: "shopping",
  });
});
