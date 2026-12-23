import { useVault } from "./use-vault";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";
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
    try {
      const result = await unlockWithBiometrics();
      if (!result.ok) setSubmitError(result.error);
    } catch {
      setSubmitError(VAULT_ERROR_MESSAGES.biometricFailed);
    } finally {
      setIsBiometricPending(false);
    }
  };

  const hasPrompted = useRef(false);
  const promptFingerprint = useEffectEvent(unlockWithFingerprint);
  useEffect(() => {
    if (canUnlockWithBiometrics && !hasPrompted.current) {
      hasPrompted.current = true;
      void promptFingerprint();
    }
  }, [canUnlockWithBiometrics]);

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
