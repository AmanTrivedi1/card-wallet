import { useState } from "react";
import { useVault } from "./use-vault";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  newPassphraseSchema,
  recoveryKeySchema,
  type NewPassphraseFormValues,
  type RecoveryKeyFormValues,
} from "@/features/vault/vault.schemas";

type RecoveryStep = "recovery-key" | "new-passphrase";

export function useVaultRecoveryForm() {
  const { checkRecoveryKey, resetPassphrase } = useVault();
  const [step, setStep] = useState<RecoveryStep>("recovery-key");
  const [submitError, setSubmitError] = useState<string>();
  const recoveryForm = useForm<RecoveryKeyFormValues>({
    resolver: zodResolver(recoveryKeySchema),
    defaultValues: { recoveryKey: "" },
  });
  const passphraseForm = useForm<NewPassphraseFormValues>({
    resolver: zodResolver(newPassphraseSchema),
    defaultValues: { passphrase: "", confirmation: "" },
  });

  const submitRecoveryKey = recoveryForm.handleSubmit(({ recoveryKey }) => {
    setSubmitError(undefined);
    const result = checkRecoveryKey(recoveryKey);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setStep("new-passphrase");
  });

  const submitNewPassphrase = passphraseForm.handleSubmit(async ({ passphrase }) => {
    setSubmitError(undefined);
    const result = await resetPassphrase(recoveryForm.getValues("recoveryKey"), passphrase);

    if (!result.ok) {
      setSubmitError(result.error);
    }
  });

  return {
    step,
    recoveryControl: recoveryForm.control,
    passphraseControl: passphraseForm.control,
    setPassphraseFocus: passphraseForm.setFocus,
    submitRecoveryKey,
    submitNewPassphrase,
    isResetting: passphraseForm.formState.isSubmitting,
    submitError,
    backToRecoveryKey: () => {
      setSubmitError(undefined);
      setStep("recovery-key");
    },
  };
}
