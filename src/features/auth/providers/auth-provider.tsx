import type { Session } from "@supabase/supabase-js";
import { useEffect, useState, type PropsWithChildren } from "react";
import { AuthContext, type AuthContextValue } from "@/features/auth/hooks/use-auth";
import { useSupabaseAutoRefresh } from "@/features/auth/hooks/use-supabase-auto-refresh";
import * as authService from "@/features/auth/services/auth.service";
import { cancelScheduledNotifications } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";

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
    let previousUserId: string | undefined;
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      const nextUserId = nextSession?.user.id;
      if (event === "SIGNED_OUT" || (previousUserId && previousUserId !== nextUserId)) {
        setIsRecoveryPending(false);
        void cancelScheduledNotifications().catch(() => undefined);
      }
      previousUserId = nextUserId;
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
        default:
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
