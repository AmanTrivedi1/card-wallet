import { statementPasswordSchema } from "@/features/statements/statements.schemas";
import { MAX_STATEMENT_PASSWORD_LENGTH } from "@/features/statements/statements.constants";

describe("statementPasswordSchema", () => {
  it("keeps the password exactly as typed", () => {
    expect(statementPasswordSchema.parse({ password: " Ab1 ", shouldRemember: true })).toEqual({
      password: " Ab1 ",
      shouldRemember: true,
    });
  });

  it("rejects empty and overly long passwords", () => {
    expect(statementPasswordSchema.safeParse({ password: "", shouldRemember: false }).success).toBe(
      false,
    );
    expect(
      statementPasswordSchema.safeParse({
        password: "x".repeat(MAX_STATEMENT_PASSWORD_LENGTH + 1),
        shouldRemember: false,
      }).success,
    ).toBe(false);
  });
});
