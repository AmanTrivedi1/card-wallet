import type { Session, User } from "@supabase/supabase-js";

/** Every auth operation resolves to one of these instead of throwing. */
export type AuthResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
};

export type AuthSessionData = {
  user: User | null;
  session: Session | null;
};
