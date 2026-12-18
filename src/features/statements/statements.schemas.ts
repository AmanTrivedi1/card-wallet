import { z } from "zod";
import { MAX_STATEMENT_PASSWORD_LENGTH } from "./statements.constants";
import { STATEMENT_VALIDATION_MESSAGES } from "./statements.messages";

// Passwords are used exactly as typed: no trimming or case changes.
export const statementPasswordSchema = z.object({
  password: z
    .string()
    .min(1, STATEMENT_VALIDATION_MESSAGES.passwordRequired)
    .max(MAX_STATEMENT_PASSWORD_LENGTH, STATEMENT_VALIDATION_MESSAGES.passwordTooLong),
  shouldRemember: z.boolean(),
});

export type StatementPasswordValues = z.infer<typeof statementPasswordSchema>;
