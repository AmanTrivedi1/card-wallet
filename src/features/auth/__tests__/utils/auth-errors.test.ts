import { AUTH_ERROR_MESSAGES } from "@/features/auth/auth.messages";
import { toFriendlyAuthError } from "@/features/auth/utils/auth-errors";
import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";

const FALLBACK = "Something went wrong.";

describe("toFriendlyAuthError", () => {
  it.each([
    ["invalid_credentials", AUTH_ERROR_MESSAGES.invalidCredentials],
    ["email_not_confirmed", AUTH_ERROR_MESSAGES.emailNotConfirmed],
    ["user_already_exists", AUTH_ERROR_MESSAGES.accountExists],
    ["weak_password", AUTH_ERROR_MESSAGES.weakPassword],
    ["over_request_rate_limit", AUTH_ERROR_MESSAGES.rateLimited],
    ["otp_expired", AUTH_ERROR_MESSAGES.invalidLink],
  ])("maps the %s code", (code, message) => {
    expect(toFriendlyAuthError(new AuthApiError("raw", 400, code), FALLBACK)).toBe(message);
  });

  it("treats retryable fetch errors as network problems", () => {
    expect(toFriendlyAuthError(new AuthRetryableFetchError("Failed", 0), FALLBACK)).toBe(
      AUTH_ERROR_MESSAGES.network,
    );
  });

  it("falls back to the message text for errors without a code", () => {
    expect(toFriendlyAuthError(new TypeError("Network request failed"), FALLBACK)).toBe(
      AUTH_ERROR_MESSAGES.network,
    );
  });

  it("uses the fallback for anything unrecognized", () => {
    expect(toFriendlyAuthError(new AuthApiError("raw", 500, "unexpected_failure"), FALLBACK)).toBe(
      FALLBACK,
    );
    expect(toFriendlyAuthError("not an error", FALLBACK)).toBe(FALLBACK);
  });
});
