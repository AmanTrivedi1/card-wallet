import type { AuthError } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import { supabase } from "@/lib/supabase";
import { AUTH_CALLBACK_PATH } from "./auth.constants";
import { toFriendlyAuthError } from "./auth.errors";
import { AUTH_ERROR_MESSAGES, AUTH_FALLBACK_MESSAGES } from "./auth.messages";
import type { AuthResult, AuthSessionData, SignUpInput } from "./auth.types";
import { parseAuthLink, toInternationalPhoneNumber } from "./auth.utils";

/*
 * Thin wrappers around Supabase Auth. They never throw: every call resolves to
 * an AuthResult with either data or a user-friendly error message.
 * Inputs are expected to be validated already (see auth.schemas.ts).
 */

function getAuthCallbackUrl() {
  return Linking.createURL(AUTH_CALLBACK_PATH);
}

function failure(error: string): AuthResult<never> {
  return { ok: false, error };
}

/** Runs a Supabase request and converts both returned and thrown errors. */
async function runAuthRequest<TResponse extends { error: AuthError | null }, TData>(
  request: () => Promise<TResponse>,
  toData: (response: TResponse) => TData,
  fallbackMessage: string,
): Promise<AuthResult<TData>> {
  try {
    const response = await request();

    if (response.error) {
      return failure(toFriendlyAuthError(response.error, fallbackMessage));
    }

    return { ok: true, data: toData(response) };
  } catch (error) {
    return failure(toFriendlyAuthError(error, fallbackMessage));
  }
}

function toSessionData({ data }: { data: AuthSessionData }): AuthSessionData {
  return { user: data.user, session: data.session };
}

export function signUp(input: SignUpInput): Promise<AuthResult<AuthSessionData>> {
  const phoneNumber = toInternationalPhoneNumber(input.phoneNumber);

  return runAuthRequest(
    () =>
      supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
          data: {
            full_name: input.fullName.trim(),
            ...(phoneNumber && { phone_number: phoneNumber }),
          },
          emailRedirectTo: getAuthCallbackUrl(),
        },
      }),
    toSessionData,
    AUTH_FALLBACK_MESSAGES.signUp,
  );
}

export function signIn(email: string, password: string): Promise<AuthResult<AuthSessionData>> {
  return runAuthRequest(
    () => supabase.auth.signInWithPassword({ email: email.trim(), password }),
    toSessionData,
    AUTH_FALLBACK_MESSAGES.signIn,
  );
}

export function signOut(): Promise<AuthResult<null>> {
  return runAuthRequest(
    () => supabase.auth.signOut(),
    () => null,
    AUTH_FALLBACK_MESSAGES.signOut,
  );
}

export function sendPasswordRecovery(email: string): Promise<AuthResult<null>> {
  return runAuthRequest(
    () =>
      supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: getAuthCallbackUrl(),
      }),
    () => null,
    AUTH_FALLBACK_MESSAGES.passwordRecovery,
  );
}

export function updatePassword(password: string): Promise<AuthResult<null>> {
  return runAuthRequest(
    () => supabase.auth.updateUser({ password }),
    () => null,
    AUTH_FALLBACK_MESSAGES.updatePassword,
  );
}

/**
 * Signs the user in from an email confirmation or password recovery link.
 * For recovery links Supabase emits a PASSWORD_RECOVERY event, which
 * AuthProvider turns into `isRecoveryPending`.
 */
export async function completeAuthLink(url: string): Promise<AuthResult<null>> {
  const credentials = parseAuthLink(url);

  if (!credentials) {
    return failure(AUTH_ERROR_MESSAGES.invalidLink);
  }

  const request =
    credentials.kind === "code"
      ? () => supabase.auth.exchangeCodeForSession(credentials.code)
      : () =>
          supabase.auth.verifyOtp({ token_hash: credentials.tokenHash, type: credentials.type });

  return runAuthRequest(request, () => null, AUTH_FALLBACK_MESSAGES.authLink);
}
