import { Redirect } from "expo-router";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { StatusScreen } from "@/components/ui/status-screen";

export default function IndexScreen() {
  const { isLoading, session, isRecoveryPending } = useAuth();

  if (isLoading) {
    return <StatusScreen loading message="Restoring your session…" />;
  }

  if (isRecoveryPending) {
    return <Redirect href="/reset-password" />;
  }

  return <Redirect href={session ? "/home" : "/intro"} />;
}
