import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext } from "react";
import type { AuthResult, AuthSessionData, SignUpInput } from "@/features/auth/auth.types";

export type AuthContextValue = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isRecoveryPending: boolean;
  signUp: (input: SignUpInput) => Promise<AuthResult<AuthSessionData>>;
  signIn: (email: string, password: string) => Promise<AuthResult<AuthSessionData>>;
  signOut: () => Promise<AuthResult<null>>;
  sendPasswordRecovery: (email: string) => Promise<AuthResult<null>>;
  updatePassword: (password: string) => Promise<AuthResult<null>>;
  completeAuthLink: (url: string) => Promise<AuthResult<null>>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
