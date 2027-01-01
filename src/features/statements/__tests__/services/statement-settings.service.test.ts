import { generateVaultKey, VaultDecryptError } from "@/features/vault/security/vault-crypto";
import {
  decryptStatementPassword,
  readSavedPasswords,
  toStatementSettingsRow,
} from "@/features/statements/services/statement-settings.service";

jest.mock("@/lib/supabase", () => ({}));

describe("statement password settings", () => {
  it("stores the password only encrypted and decrypts it with the same vault key", () => {
    const vaultKey = generateVaultKey();
    const row = toStatementSettingsRow(vaultKey, "user-1", "card-1", "SAMP1234");
    const encrypted = { ciphertext: row.encrypted_payload, nonce: row.payload_nonce };

    expect(JSON.stringify(row)).not.toContain("SAMP1234");
    expect(row).toMatchObject({ user_id: "user-1", card_id: "card-1" });
    expect(decryptStatementPassword(vaultKey, encrypted)).toBe("SAMP1234");
    expect(() => decryptStatementPassword(generateVaultKey(), encrypted)).toThrow(
      VaultDecryptError,
    );
  });

  it("tries the chosen card's password first, each once, and skips one it can't read", () => {
    const vaultKey = generateVaultKey();
    const save = (cardId: string, password: string, key = vaultKey) => {
      const row = toStatementSettingsRow(key, "user-1", cardId, password);
      return { cardId, encrypted: { ciphertext: row.encrypted_payload, nonce: row.payload_nonce } };
    };
    const saved = [
      save("card-1", "ONE"),
      save("card-2", "TWO"),
      save("card-3", "ONE"),
      save("card-4", "LOST", generateVaultKey()),
    ];

    expect(readSavedPasswords(vaultKey, saved, "card-2")).toEqual(["TWO", "ONE"]);
    expect(readSavedPasswords(vaultKey, saved, null)).toEqual(["ONE", "TWO"]);
  });
});
