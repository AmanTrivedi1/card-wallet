import { ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { PropsWithChildren } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "@/features/auth/providers/auth-provider";
import { NAV_THEME } from "@/lib/theme";

/** Every app-wide provider, in the order they must wrap the app. */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider value={NAV_THEME}>
          <StatusBar style="light" />
          {children}
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
