import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/features/auth/auth.schemas";
import { useAuth } from "@/features/auth/providers/auth-provider";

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
