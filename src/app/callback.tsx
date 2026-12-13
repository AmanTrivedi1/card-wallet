import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AuthStatusScreen } from "@/features/auth/components/auth-status-screen";
import { useAuth } from "@/features/auth/providers/auth-provider";

export default function AuthCallbackScreen() {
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

  if (error) {
    return (
      <AuthStatusScreen
        title="Link expired"
        message={error}
        action={{ label: "Back to Log in", href: "/login" }}
      />
    );
  }

  return (
    <AuthStatusScreen
      loading
      title="Opening your secure link"
      message="Please wait while we verify your account."
    />
  );
}
