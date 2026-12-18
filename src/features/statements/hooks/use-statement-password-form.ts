import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  statementPasswordSchema,
  type StatementPasswordValues,
} from "@/features/statements/statements.schemas";

/** The typed password is cleared as soon as it is handed over or the sheet is cancelled. */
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
