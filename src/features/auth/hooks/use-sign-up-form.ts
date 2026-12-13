import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { signUpSchema, type SignUpFormValues } from "@/features/auth/auth.schemas";
import { useAuth } from "@/features/auth/providers/auth-provider";

export function useSignUpForm() {
  const { signUp } = useAuth();
  const [submitError, setSubmitError] = useState<string>();
  const [isConfirmationPending, setIsConfirmationPending] = useState(false);
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      password: "",
      acceptedTerms: false,
    },
  });

  const submit = form.handleSubmit(async ({ fullName, email, phoneNumber, password }) => {
    setSubmitError(undefined);
    const result = await signUp({ fullName, email, phoneNumber, password });

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    // No session means Supabase sent a confirmation email first.
    if (!result.data.session) {
      setIsConfirmationPending(true);
    }
  });

  return {
    control: form.control,
    setFocus: form.setFocus,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
    isConfirmationPending,
  };
}
