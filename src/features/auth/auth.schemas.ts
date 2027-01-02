import { z } from "zod";
import { VALIDATION_MESSAGES } from "./auth.messages";
import { MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from "./auth.constants";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailField = z
  .string()
  .trim()
  .min(1, VALIDATION_MESSAGES.emailRequired)
  .regex(EMAIL_PATTERN, VALIDATION_MESSAGES.emailInvalid);

const currentPasswordField = z.string().min(1, VALIDATION_MESSAGES.passwordRequired);

const newPasswordField = z
  .string()
  .min(1, VALIDATION_MESSAGES.passwordRequired)
  .min(MIN_PASSWORD_LENGTH, VALIDATION_MESSAGES.passwordTooShort);

const fullNameField = z
  .string()
  .trim()
  .min(1, VALIDATION_MESSAGES.fullNameRequired)
  .max(MAX_NAME_LENGTH, VALIDATION_MESSAGES.fullNameTooLong);

export const loginSchema = z.object({
  email: emailField,
  password: currentPasswordField,
});

export const signUpSchema = z.object({
  fullName: fullNameField,
  email: emailField,
  password: newPasswordField,
});

export const nameSchema = z.object({
  fullName: fullNameField,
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
export type NameFormValues = z.infer<typeof nameSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
