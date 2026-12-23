import { useState } from "react";
import { router } from "expo-router";
import { useAuth } from "./use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/features/auth/auth.schemas";

export function useResetPasswordForm() {
  const { updatePassword } = useAuth();
  const [submitError, setSubmitError] = useState<string>();
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmation: "" },
  });

  const submit = form.handleSubmit(async ({ password }) => {
    setSubmitError(undefined);
    const result = await updatePassword(password);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    router.replace("/");
  });

  return {
    control: form.control,
    setFocus: form.setFocus,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
  };
}
