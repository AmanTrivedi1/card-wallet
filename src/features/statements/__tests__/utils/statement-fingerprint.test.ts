import { fingerprintStatement } from "@/features/statements/utils/statement-fingerprint";
import { generateVaultKey } from "@/features/vault/security/vault-crypto";

describe("fingerprintStatement", () => {
  it("is stable for the same file and vault, and differs across vaults and files", () => {
    const vaultKey = generateVaultKey();
    const pdf = "JVBERi0xLjQKc2FtcGxl";

    expect(fingerprintStatement(vaultKey, pdf)).toBe(fingerprintStatement(vaultKey, pdf));
    expect(fingerprintStatement(vaultKey, pdf)).toMatch(/^[0-9a-f]{64}$/);
    expect(fingerprintStatement(generateVaultKey(), pdf)).not.toBe(
      fingerprintStatement(vaultKey, pdf),
    );
    expect(fingerprintStatement(vaultKey, `${pdf}A`)).not.toBe(fingerprintStatement(vaultKey, pdf));
  });
});
