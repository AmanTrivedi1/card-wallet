import { useState } from "react";
import { useAuth } from "./use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/features/auth/auth.schemas";

export function useForgotPasswordForm() {
  const { sendPasswordRecovery } = useAuth();
  const [submitError, setSubmitError] = useState<string>();
  const [isSent, setIsSent] = useState(false);
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const submit = form.handleSubmit(async ({ email }) => {
    setSubmitError(undefined);
    const result = await sendPasswordRecovery(email);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setIsSent(true);
  });

  return {
    control: form.control,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
    isSent,
  };
}
