import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";
import { vaultUnlockSchema, type VaultUnlockFormValues } from "@/features/vault/vault.schemas";
import { useVault } from "./use-vault";

export function useVaultUnlockForm() {
  const { unlockWithPassphrase, unlockWithBiometrics, canUnlockWithBiometrics } = useVault();
  const [submitError, setSubmitError] = useState<string>();
  const [isBiometricPending, setIsBiometricPending] = useState(false);
  const form = useForm<VaultUnlockFormValues>({
    resolver: zodResolver(vaultUnlockSchema),
    defaultValues: { passphrase: "" },
  });

  const submit = form.handleSubmit(async ({ passphrase }) => {
    setSubmitError(undefined);
    const result = await unlockWithPassphrase(passphrase);

    if (!result.ok) {
      setSubmitError(result.error);
    }
  });

  const unlockWithFingerprint = async () => {
    setIsBiometricPending(true);
    setSubmitError(undefined);
    try {
      const result = await unlockWithBiometrics();
      if (!result.ok) setSubmitError(result.error);
    } catch {
      setSubmitError(VAULT_ERROR_MESSAGES.biometricFailed);
    } finally {
      setIsBiometricPending(false);
    }
  };

  return {
    control: form.control,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
    canUnlockWithBiometrics,
    unlockWithFingerprint,
    isBiometricPending,
  };
}
