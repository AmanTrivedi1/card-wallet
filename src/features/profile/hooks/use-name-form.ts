import { useState } from "react";
import { toast } from "@/lib/toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PROFILE_MESSAGES } from "@/features/profile/profile.messages";
import { nameSchema, type NameFormValues } from "@/features/auth/auth.schemas";

export function useNameForm(fullName: string) {
  const { updateName } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const { control, formState, handleSubmit, reset } = useForm<NameFormValues>({
    resolver: zodResolver(nameSchema),
    defaultValues: { fullName },
  });
  const { isDirty, isSubmitting } = formState;

  const submit = handleSubmit(async (values) => {
    setError(undefined);
    const result = await updateName(values.fullName);
    if (!result.ok) return setError(result.error);
    setIsOpen(false);
    toast.add({ title: PROFILE_MESSAGES.nameSaved });
  });

  return {
    control,
    isOpen,
    open: () => {
      reset({ fullName });
      setError(undefined);
      setIsOpen(true);
    },
    close: () => {
      if (!isSubmitting) setIsOpen(false);
    },
    canSave: isDirty,
    isSaving: isSubmitting,
    submit: () => void submit(),
    error,
  };
}
