import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  statementPasswordSchema,
  type StatementPasswordValues,
} from "@/features/statements/statements.schemas";

export function useStatementPasswordForm(onUnlock: (values: StatementPasswordValues) => void) {
  const form = useForm<StatementPasswordValues>({
    resolver: zodResolver(statementPasswordSchema),
    defaultValues: { password: "", shouldRemember: false },
  });

  const clearPassword = () => form.resetField("password");

  const submit = () =>
    void form.handleSubmit((values) => {
      clearPassword();
      onUnlock(values);
    })();

  return { control: form.control, submit, clearPassword };
}
