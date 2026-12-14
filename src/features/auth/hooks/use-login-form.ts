import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginFormValues } from "@/features/auth/auth.schemas";
import { useAuth } from "./use-auth";

export function useLoginForm() {
  const { signIn } = useAuth();
  const [submitError, setSubmitError] = useState<string>();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = form.handleSubmit(async ({ email, password }) => {
    setSubmitError(undefined);
    const result = await signIn(email, password);

    if (!result.ok) {
      setSubmitError(result.error);
    }
  });

  return {
    control: form.control,
    setFocus: form.setFocus,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
  };
}
