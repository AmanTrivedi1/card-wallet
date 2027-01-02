import { VALIDATION_MESSAGES } from "@/features/auth/auth.messages";
import {
  loginSchema,
  nameSchema,
  resetPasswordSchema,
  signUpSchema,
} from "@/features/auth/auth.schemas";

/** The first error message for each field, like react-hook-form shows. */
function fieldErrors(result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) {
  const errors: Record<string, string> = {};

  for (const issue of result.error?.issues ?? []) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }

  return errors;
}

const validSignUp = {
  fullName: "Test User",
  email: "test@example.com",
  password: "Abcdefg1",
};

describe("loginSchema", () => {
  it("requires an email and a password", () => {
    expect(fieldErrors(loginSchema.safeParse({ email: "", password: "" }))).toEqual({
      email: VALIDATION_MESSAGES.emailRequired,
      password: VALIDATION_MESSAGES.passwordRequired,
    });
  });

  it("rejects a malformed email", () => {
    expect(fieldErrors(loginSchema.safeParse({ email: "bad", password: "x" }))).toEqual({
      email: VALIDATION_MESSAGES.emailInvalid,
    });
  });

  it("trims the email", () => {
    expect(loginSchema.parse({ email: "  a@b.co ", password: "x" }).email).toBe("a@b.co");
  });

  it("accepts any non-empty password when logging in", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "1" }).success).toBe(true);
  });
});

describe("signUpSchema", () => {
  it("accepts valid input", () => {
    expect(signUpSchema.safeParse(validSignUp).success).toBe(true);
  });

  it("requires a password of at least 8 characters", () => {
    const result = signUpSchema.safeParse({ ...validSignUp, password: "short" });
    expect(fieldErrors(result)).toEqual({ password: VALIDATION_MESSAGES.passwordTooShort });
  });
});

it("trims a name, and refuses an empty or very long one", () => {
  expect(nameSchema.parse({ fullName: "  Priya Verma " }).fullName).toBe("Priya Verma");
  expect(nameSchema.safeParse({ fullName: "x".repeat(60) }).success).toBe(true);
  expect(fieldErrors(nameSchema.safeParse({ fullName: "  " }))).toEqual({
    fullName: VALIDATION_MESSAGES.fullNameRequired,
  });
  expect(fieldErrors(nameSchema.safeParse({ fullName: "x".repeat(61) }))).toEqual({
    fullName: VALIDATION_MESSAGES.fullNameTooLong,
  });
});

describe("resetPasswordSchema", () => {
  it("reports a mismatch on the confirmation field", () => {
    const result = resetPasswordSchema.safeParse({ password: "Abcdefg1", confirmation: "nope" });
    expect(fieldErrors(result)).toEqual({ confirmation: VALIDATION_MESSAGES.passwordMismatch });
  });

  it("accepts matching passwords", () => {
    const values = { password: "Abcdefg1", confirmation: "Abcdefg1" };
    expect(resetPasswordSchema.safeParse(values).success).toBe(true);
  });
});
