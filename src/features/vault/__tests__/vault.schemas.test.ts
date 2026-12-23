import { VAULT_VALIDATION_MESSAGES } from "@/features/vault/vault.messages";
import { generateRecoveryKey } from "@/features/vault/security/vault-crypto";
import { newPassphraseSchema, recoveryKeySchema } from "@/features/vault/vault.schemas";

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0]?.message;
}

describe("recoveryKeySchema", () => {
  it("accepts a generated key, also lowercase or without dashes", () => {
    const key = generateRecoveryKey();

    expect(recoveryKeySchema.safeParse({ recoveryKey: key }).success).toBe(true);
    expect(recoveryKeySchema.safeParse({ recoveryKey: key.toLowerCase() }).success).toBe(true);
    expect(recoveryKeySchema.safeParse({ recoveryKey: key.replace(/-/g, "") }).success).toBe(true);
  });

  it("requires a value", () => {
    expect(firstError(recoveryKeySchema.safeParse({ recoveryKey: "  " }))).toBe(
      VAULT_VALIDATION_MESSAGES.recoveryKeyRequired,
    );
  });

  it("rejects the wrong length", () => {
    expect(firstError(recoveryKeySchema.safeParse({ recoveryKey: "ABCD-EFGH" }))).toBe(
      VAULT_VALIDATION_MESSAGES.recoveryKeyInvalid,
    );
  });
});

describe("newPassphraseSchema", () => {
  it("requires at least 12 characters", () => {
    const result = newPassphraseSchema.safeParse({ passphrase: "short", confirmation: "short" });
    expect(firstError(result)).toBe(VAULT_VALIDATION_MESSAGES.passphraseTooShort);
  });

  it("requires a matching confirmation", () => {
    const result = newPassphraseSchema.safeParse({
      passphrase: "a long passphrase",
      confirmation: "something else",
    });
    expect(firstError(result)).toBe(VAULT_VALIDATION_MESSAGES.passphraseMismatch);
  });
});
