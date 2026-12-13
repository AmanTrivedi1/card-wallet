import { VALIDATION_MESSAGES } from "./auth.messages";
import { loginSchema, resetPasswordSchema, signUpSchema } from "./auth.schemas";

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
  phoneNumber: "",
  password: "Abcdefg1",
  acceptedTerms: true,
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
  it("accepts valid input with no phone number", () => {
    expect(signUpSchema.safeParse(validSignUp).success).toBe(true);
  });

  it("rejects a partial phone number", () => {
    const result = signUpSchema.safeParse({ ...validSignUp, phoneNumber: "98765" });
    expect(fieldErrors(result)).toEqual({ phoneNumber: VALIDATION_MESSAGES.phoneNumberInvalid });
  });

  it("requires a password of at least 8 characters", () => {
    const result = signUpSchema.safeParse({ ...validSignUp, password: "short" });
    expect(fieldErrors(result)).toEqual({ password: VALIDATION_MESSAGES.passwordTooShort });
  });

  it("requires accepting the terms", () => {
    const result = signUpSchema.safeParse({ ...validSignUp, acceptedTerms: false });
    expect(fieldErrors(result)).toEqual({ acceptedTerms: VALIDATION_MESSAGES.termsRequired });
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
