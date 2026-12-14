import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function RootNavigator() {
  const { isLoading, session } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hide();
    }
  }, [isLoading]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="callback" />
      <Stack.Screen name="reset-password" />
      <Stack.Protected guard={!session} redirectTo="(app)">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(session)} redirectTo="(auth)">
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
