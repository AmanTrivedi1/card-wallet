import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from "react";
import type { AuthResult, AuthSessionData, SignUpInput } from "@/features/auth/auth.types";
import { useSupabaseAutoRefresh } from "@/features/auth/hooks/use-supabase-auto-refresh";
import * as authService from "@/features/auth/services/auth.service";
import { cancelScheduledNotifications } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";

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

const AuthContext = createContext<AuthContextValue | null>(null);
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}

/**
 * The single source of truth for the signed-in user. All state comes from
 * Supabase's auth events, so every action below (sign in, sign out, ...)
 * updates the app automatically through the listener.
 */
export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecoveryPending, setIsRecoveryPending] = useState(false);

  useSupabaseAutoRefresh();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);

      switch (event) {
        case "INITIAL_SESSION":
          setIsLoading(false);
          break;
        case "PASSWORD_RECOVERY":
          setIsRecoveryPending(true);
          break;
        case "USER_UPDATED":
          setIsRecoveryPending(false);
          break;
        case "SIGNED_OUT":
          setIsRecoveryPending(false);
          void cancelScheduledNotifications().catch(() => undefined);
          break;
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const value: AuthContextValue = {
    user: session?.user ?? null,
    session,
    isLoading,
    isRecoveryPending,
    signUp: authService.signUp,
    signIn: authService.signIn,
    signOut: authService.signOut,
    sendPasswordRecovery: authService.sendPasswordRecovery,
    updatePassword: authService.updatePassword,
    completeAuthLink: authService.completeAuthLink,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
