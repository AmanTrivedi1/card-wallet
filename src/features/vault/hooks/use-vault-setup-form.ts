import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useVault } from "@/features/vault/providers/vault-provider";
import { generateRecoveryKey } from "@/features/vault/security/vault-crypto";
import { vaultSetupSchema, type VaultSetupFormValues } from "@/features/vault/vault.schemas";

type SetupStep = "passphrase" | "recovery-key";

/**
 * Two-step vault setup: choose a passphrase, then save the recovery key.
 * Nothing is stored until the user confirms they saved the recovery key.
 */
export function useVaultSetupForm() {
  const { createVault } = useVault();
  const [step, setStep] = useState<SetupStep>("passphrase");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [submitError, setSubmitError] = useState<string>();
  const [isCreating, setIsCreating] = useState(false);
  const form = useForm<VaultSetupFormValues>({
    resolver: zodResolver(vaultSetupSchema),
    defaultValues: { passphrase: "", confirmation: "" },
  });

  const continueToRecoveryKey = form.handleSubmit(() => {
    setRecoveryKey(generateRecoveryKey());
    setSubmitError(undefined);
    setStep("recovery-key");
  });

  const confirmAndCreate = async () => {
    setIsCreating(true);
    setSubmitError(undefined);
    const result = await createVault(form.getValues("passphrase"), recoveryKey);
    setIsCreating(false);

    if (!result.ok) {
      setSubmitError(result.error);
    }
  };

  return {
    step,
    control: form.control,
    setFocus: form.setFocus,
    recoveryKey,
    continueToRecoveryKey,
    confirmAndCreate,
    backToPassphrase: () => setStep("passphrase"),
    submitError,
    isCreating,
  };
}
