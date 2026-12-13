import { MIN_PASSWORD_LENGTH } from "./auth.constants";

/** Shown next to form fields before anything is sent to Supabase. */
export const VALIDATION_MESSAGES = {
  emailRequired: "Enter your email address.",
  emailInvalid: "Enter a valid email address.",
  passwordRequired: "Enter your password.",
  passwordTooShort: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  passwordMismatch: "The passwords don't match.",
  fullNameRequired: "Enter your full name.",
} as const;

/** Friendly versions of errors Supabase returns. */
export const AUTH_ERROR_MESSAGES = {
  invalidCredentials: "The email or password is incorrect.",
  emailNotConfirmed: "Please confirm your email before logging in.",
  accountExists: "An account with this email already exists. Try logging in.",
  weakPassword: "Choose a stronger password that meets the password requirements.",
  samePassword: "Choose a password that's different from your current one.",
  network: "We couldn't connect. Check your internet connection and try again.",
  rateLimited: "Too many attempts. Wait a little and try again.",
  invalidLink: "This link is invalid or expired. Request a new one.",
  signUpDisabled: "New sign-ups are currently turned off.",
} as const;

/** Used when an error doesn't match anything in AUTH_ERROR_MESSAGES. */
export const AUTH_FALLBACK_MESSAGES = {
  signUp: "We couldn't create your account. Try again.",
  signIn: "We couldn't log you in. Try again.",
  signOut: "We couldn't sign you out. Try again.",
  passwordRecovery: "We couldn't send the recovery email. Try again.",
  updatePassword: "We couldn't update your password. Try again.",
  authLink: AUTH_ERROR_MESSAGES.invalidLink,
} as const;

/** Intro screen (design 01), the first screen signed-out users see. */
export const INTRO_MESSAGES = {
  appName: "card wallet",
  taglineFirst: "every card you own.",
  taglineSecond: "locked, organised, never late.",
  getStarted: "Get started",
  securityNote: "AES-256 encrypted · only you hold the key",
} as const;
