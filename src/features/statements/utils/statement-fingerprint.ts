import { STATEMENT_FINGERPRINT_PURPOSE } from "@/features/statements/statements.constants";
import { deriveSubkey, keyedHash } from "@/features/vault/security/vault-crypto";

export function fingerprintStatement(vaultKey: Uint8Array, pdfBase64: string): string {
  return keyedHash(deriveSubkey(vaultKey, STATEMENT_FINGERPRINT_PURPOSE), pdfBase64);
}
