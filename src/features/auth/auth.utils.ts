import type { EmailOtpType } from "@supabase/supabase-js";
import {
  MIN_PASSWORD_LENGTH,
  PHONE_COUNTRY_CODE,
  PHONE_NUMBER_LENGTH,
  STRONG_PASSWORD_LENGTH,
} from "./auth.constants";

// ─── Phone numbers ───────────────────────────────────────────────────────────

/** Keeps only digits, capped at the mobile number length. Use on every keystroke. */
export function sanitizePhoneInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, PHONE_NUMBER_LENGTH);
}

/** "9876543210" → "+919876543210". Returns undefined for an empty number. */
export function toInternationalPhoneNumber(phoneNumber: string): string | undefined {
  const digits = phoneNumber.replace(/\D/g, "");
  return digits ? `${PHONE_COUNTRY_CODE}${digits}` : undefined;
}

// ─── Password strength ───────────────────────────────────────────────────────

export type PasswordStrength = {
  /** 0–4: one point per rule met. */
  score: number;
  level: "empty" | "weak" | "fair" | "strong";
};

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, level: "empty" };
  }

  const rules = [
    password.length >= MIN_PASSWORD_LENGTH,
    password.length >= STRONG_PASSWORD_LENGTH,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /[\d\W]/.test(password),
  ];
  const score = rules.filter(Boolean).length;

  if (score >= 3) {
    return { score, level: "strong" };
  }

  return { score, level: score === 2 ? "fair" : "weak" };
}

// ─── Auth links (email confirmation / password recovery) ─────────────────────

const EMAIL_OTP_TYPES = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const satisfies readonly EmailOtpType[];

type LinkOtpType = (typeof EMAIL_OTP_TYPES)[number];

function isEmailOtpType(value: string | null): value is LinkOtpType {
  return EMAIL_OTP_TYPES.includes(value as LinkOtpType);
}

/**
 * What an email link carries to sign the user in:
 * - "code": the normal PKCE link (`?code=...`).
 * - "tokenHash": a link from a custom email template (`?token_hash=...&type=...`).
 */
export type AuthLinkCredentials =
  { kind: "code"; code: string } | { kind: "tokenHash"; tokenHash: string; type: LinkOtpType };

/**
 * Reads the credentials from an auth link. Returns null when the link is
 * malformed, reports an error, or carries no credentials.
 */
export function parseAuthLink(url: string): AuthLinkCredentials | null {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

  // Supabase can put errors in the query string or the #fragment.
  const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ""));
  const getParam = (key: string) => parsedUrl.searchParams.get(key) ?? hashParams.get(key);

  if (getParam("error") || getParam("error_code")) {
    return null;
  }

  const code = getParam("code");
  if (code) {
    return { kind: "code", code };
  }

  const tokenHash = getParam("token_hash");
  const type = getParam("type");
  if (tokenHash && isEmailOtpType(type)) {
    return { kind: "tokenHash", tokenHash, type };
  }

  return null;
}
