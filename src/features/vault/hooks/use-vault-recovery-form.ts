import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useVault } from "@/features/vault/providers/vault-provider";
import {
  newPassphraseSchema,
  recoveryKeySchema,
  type NewPassphraseFormValues,
  type RecoveryKeyFormValues,
} from "@/features/vault/vault.schemas";

type RecoveryStep = "recovery-key" | "new-passphrase";

/**
 * "Forgot passphrase?": check the recovery key on the phone, then choose a new
 * passphrase. Nothing is saved until the new passphrase is submitted.
 */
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
