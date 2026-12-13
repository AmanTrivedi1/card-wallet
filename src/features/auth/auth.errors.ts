import { isAuthError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { AUTH_ERROR_MESSAGES } from "./auth.messages";

/** Supabase error codes: https://supabase.com/docs/guides/auth/debugging/error-codes */
const MESSAGES_BY_ERROR_CODE: Record<string, string> = {
  invalid_credentials: AUTH_ERROR_MESSAGES.invalidCredentials,
  email_not_confirmed: AUTH_ERROR_MESSAGES.emailNotConfirmed,
  user_already_exists: AUTH_ERROR_MESSAGES.accountExists,
  email_exists: AUTH_ERROR_MESSAGES.accountExists,
  weak_password: AUTH_ERROR_MESSAGES.weakPassword,
  same_password: AUTH_ERROR_MESSAGES.samePassword,
  over_request_rate_limit: AUTH_ERROR_MESSAGES.rateLimited,
  over_email_send_rate_limit: AUTH_ERROR_MESSAGES.rateLimited,
  request_timeout: AUTH_ERROR_MESSAGES.network,
  otp_expired: AUTH_ERROR_MESSAGES.invalidLink,
  flow_state_expired: AUTH_ERROR_MESSAGES.invalidLink,
  flow_state_not_found: AUTH_ERROR_MESSAGES.invalidLink,
  bad_code_verifier: AUTH_ERROR_MESSAGES.invalidLink,
  signup_disabled: AUTH_ERROR_MESSAGES.signUpDisabled,
};

/** Fallback for errors without a code, such as a failed fetch. */
const MESSAGES_BY_TEXT: readonly [patterns: readonly string[], message: string][] = [
  [["network", "fetch", "timeout"], AUTH_ERROR_MESSAGES.network],
  [["rate limit", "too many requests"], AUTH_ERROR_MESSAGES.rateLimited],
];

function getErrorText(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message.toLowerCase();
  }

  return "";
}

/** Turns any error thrown or returned by Supabase into a message safe to show users. */
export function toFriendlyAuthError(error: unknown, fallbackMessage: string): string {
  if (isAuthRetryableFetchError(error)) {
    return AUTH_ERROR_MESSAGES.network;
  }

  if (isAuthError(error) && error.code) {
    const message = MESSAGES_BY_ERROR_CODE[error.code];
    if (message) {
      return message;
    }
  }

  const errorText = getErrorText(error);
  const match = MESSAGES_BY_TEXT.find(([patterns]) =>
    patterns.some((pattern) => errorText.includes(pattern)),
  );

  return match?.[1] ?? fallbackMessage;
}
