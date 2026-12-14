import type { EmailOtpType } from "@supabase/supabase-js";
import { MIN_PASSWORD_LENGTH, STRONG_PASSWORD_LENGTH } from "@/features/auth/auth.constants";

export type PasswordStrength = {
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

export type AuthLinkCredentials =
  { kind: "code"; code: string } | { kind: "tokenHash"; tokenHash: string; type: LinkOtpType };

export function parseAuthLink(url: string): AuthLinkCredentials | null {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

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
