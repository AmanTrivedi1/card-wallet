import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useVault } from "@/features/vault/providers/vault-provider";
import { vaultUnlockSchema, type VaultUnlockFormValues } from "@/features/vault/vault.schemas";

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
    const result = await unlockWithBiometrics();
    setIsBiometricPending(false);

    if (!result.ok) {
      setSubmitError(result.error);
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
