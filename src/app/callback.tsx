import { StatusScreen } from "@/components/ui/status-screen";
import { useAuthLink } from "@/features/auth/hooks/use-auth";

export default function AuthCallbackScreen() {
  const { error } = useAuthLink();

  if (error) {
    return (
      <StatusScreen
        title="Link expired"
        message={error}
        action={{ label: "Back to Log in", href: "/login" }}
      />
    );
  }

  return (
    <StatusScreen
      loading
      title="Opening your secure link"
      message="Please wait while we verify your account."
    />
  );
}
