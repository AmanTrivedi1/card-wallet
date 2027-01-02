import { router } from "expo-router";
import * as Linking from "expo-linking";
import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useRef, useState } from "react";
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
  updateName: (fullName: string) => Promise<AuthResult<null>>;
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

export function useAuthLink() {
  const url = Linking.useLinkingURL();
  const { completeAuthLink } = useAuth();
  const [error, setError] = useState<string>();
  const processedUrl = useRef<string | null>(null);

  useEffect(() => {
    if (!url || processedUrl.current === url) {
      return;
    }

    processedUrl.current = url;
    let isActive = true;
    setError(undefined);

    const complete = async () => {
      const result = await completeAuthLink(url);

      if (!isActive) {
        return;
      }

      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace("/");
    };

    void complete();

    return () => {
      isActive = false;
    };
  }, [completeAuthLink, url]);

  return { error };
}
