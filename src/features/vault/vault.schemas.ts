import { z } from "zod";
import { isRecoveryKeyFormat } from "@/features/vault/security/vault-crypto";
import { MIN_PASSPHRASE_LENGTH } from "./vault.constants";
import { VAULT_VALIDATION_MESSAGES } from "./vault.messages";

/** A new passphrase plus its confirmation: vault setup and passphrase reset. */
export const newPassphraseSchema = z
  .object({
    passphrase: z
      .string()
      .min(1, VAULT_VALIDATION_MESSAGES.passphraseRequired)
      .min(MIN_PASSPHRASE_LENGTH, VAULT_VALIDATION_MESSAGES.passphraseTooShort),
    confirmation: z.string(),
  })
  .refine((values) => values.passphrase === values.confirmation, {
    message: VAULT_VALIDATION_MESSAGES.passphraseMismatch,
    path: ["confirmation"],
  });

export const vaultSetupSchema = newPassphraseSchema;

export const vaultUnlockSchema = z.object({
  passphrase: z.string().min(1, VAULT_VALIDATION_MESSAGES.passphraseRequired),
});

export const recoveryKeySchema = z.object({
  recoveryKey: z
    .string()
    .trim()
    .min(1, VAULT_VALIDATION_MESSAGES.recoveryKeyRequired)
    .refine(isRecoveryKeyFormat, VAULT_VALIDATION_MESSAGES.recoveryKeyInvalid),
});

export type NewPassphraseFormValues = z.infer<typeof newPassphraseSchema>;
export type RecoveryKeyFormValues = z.infer<typeof recoveryKeySchema>;
export type VaultSetupFormValues = z.infer<typeof vaultSetupSchema>;
export type VaultUnlockFormValues = z.infer<typeof vaultUnlockSchema>;
