import { z } from "zod";
import { MIN_PASSPHRASE_LENGTH } from "./vault.constants";
import { VAULT_VALIDATION_MESSAGES } from "./vault.messages";

export const vaultSetupSchema = z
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

export const vaultUnlockSchema = z.object({
  passphrase: z.string().min(1, VAULT_VALIDATION_MESSAGES.passphraseRequired),
});

export type VaultSetupFormValues = z.infer<typeof vaultSetupSchema>;
export type VaultUnlockFormValues = z.infer<typeof vaultUnlockSchema>;
