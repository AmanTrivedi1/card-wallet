import { generateVaultKey, VaultDecryptError } from "@/features/vault/security/vault-crypto";
import {
  decryptMerchantPreferences,
  toMerchantPreferencesRow,
  writeMerchantPreferences,
} from "@/features/statements/services/merchant-preferences.service";

type MockResult = { data: unknown; error: unknown };
let mockResult: MockResult = { data: null, error: null };

jest.mock("@/lib/supabase", () => {
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "update", "eq"]) {
    builder[method] = () => builder;
  }
  builder.insert = async () => mockResult;
  builder.maybeSingle = async () => mockResult;
  return { supabase: { from: () => builder } };
});

const vaultKey = generateVaultKey();
const merchants = { "SAMPLE CAFE": "dining" } as const;

describe("merchant preferences", () => {
  it("stores merchant names only encrypted and reads them back with the vault key", () => {
    const row = toMerchantPreferencesRow(vaultKey, "user-1", merchants);
    const saved = {
      encrypted: { ciphertext: row.encrypted_payload, nonce: row.payload_nonce },
      revision: 1,
    };

    expect(JSON.stringify(row)).not.toContain("SAMPLE CAFE");
    expect(decryptMerchantPreferences(vaultKey, saved)).toEqual(merchants);
    expect(() => decryptMerchantPreferences(generateVaultKey(), saved)).toThrow(VaultDecryptError);
  });

  it("reports stale writes instead of overwriting", async () => {
    const row = toMerchantPreferencesRow(vaultKey, "user-1", merchants);
    const stale = { ok: false, error: "stale" };

    mockResult = { data: null, error: { code: "23505" } };
    await expect(writeMerchantPreferences(row, null)).resolves.toEqual(stale);

    mockResult = { data: null, error: null };
    await expect(writeMerchantPreferences(row, null)).resolves.toEqual({ ok: true });
    await expect(writeMerchantPreferences(row, { revision: 3 })).resolves.toEqual(stale);

    mockResult = { data: { revision: 4 }, error: null };
    await expect(writeMerchantPreferences(row, { revision: 3 })).resolves.toEqual({ ok: true });
  });
});
