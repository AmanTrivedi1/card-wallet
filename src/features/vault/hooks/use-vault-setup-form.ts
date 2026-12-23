import { useState } from "react";
import { useVault } from "./use-vault";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { generateRecoveryKey } from "@/features/vault/security/vault-crypto";
import { vaultSetupSchema, type VaultSetupFormValues } from "@/features/vault/vault.schemas";

type SetupStep = "passphrase" | "recovery-key";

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
    // Keep the first key after going Back: a lost answer may have saved a vault with it.
    setRecoveryKey((current) => current || generateRecoveryKey());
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
