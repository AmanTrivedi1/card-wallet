import { z } from "zod";
import { MIN_PASSWORD_LENGTH, PHONE_NUMBER_LENGTH } from "./auth.constants";
import { VALIDATION_MESSAGES } from "./auth.messages";

/*
 * Form validation rules. Each form hook passes its schema to react-hook-form,
 * so screens never validate by hand. The auth service trusts this input.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailField = z
  .string()
  .trim()
  .min(1, VALIDATION_MESSAGES.emailRequired)
  .regex(EMAIL_PATTERN, VALIDATION_MESSAGES.emailInvalid);

/** For logging in: any existing password is accepted. */
const currentPasswordField = z.string().min(1, VALIDATION_MESSAGES.passwordRequired);

/** For choosing a password: sign-up and password reset. */
const newPasswordField = z
  .string()
  .min(1, VALIDATION_MESSAGES.passwordRequired)
  .min(MIN_PASSWORD_LENGTH, VALIDATION_MESSAGES.passwordTooShort);

/** Optional; when given, it must be a full mobile number. */
const phoneNumberField = z
  .string()
  .refine(
    (value) => !value || value.replace(/\D/g, "").length === PHONE_NUMBER_LENGTH,
    VALIDATION_MESSAGES.phoneNumberInvalid,
  );

export const loginSchema = z.object({
  email: emailField,
  password: currentPasswordField,
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(1, VALIDATION_MESSAGES.fullNameRequired),
  email: emailField,
  phoneNumber: phoneNumberField,
  password: newPasswordField,
  acceptedTerms: z.boolean().refine(Boolean, VALIDATION_MESSAGES.termsRequired),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    password: newPasswordField,
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    message: VALIDATION_MESSAGES.passwordMismatch,
    path: ["confirmation"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignUpFormValues = z.infer<typeof signUpSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
