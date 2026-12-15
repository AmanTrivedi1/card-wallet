import { useState } from "react";
import { useAuth } from "./use-auth";

export function useSignOut() {
  const { signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string>();

  const requestSignOut = async () => {
    if (isSigningOut) return;
    setSignOutError(undefined);
    setIsSigningOut(true);
    const result = await signOut();
    setIsSigningOut(false);
    if (!result.ok) setSignOutError(result.error);
  };
  return { signOut: requestSignOut, isSigningOut, signOutError };
}
