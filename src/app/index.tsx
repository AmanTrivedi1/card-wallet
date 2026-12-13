import { Redirect } from "expo-router";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";
import { useAuth } from "@/features/auth/providers/auth-provider";

export default function IndexScreen() {
  const { isLoading, session, isRecoveryPending } = useAuth();

  if (isLoading) {
    return <AuthStatusScreen loading message="Restoring your session…" />;
  }

  if (isRecoveryPending) {
    return <Redirect href="/reset-password" />;
  }

  return <Redirect href={session ? "/home" : "/welcome"} />;
}
