import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { PropsWithChildren } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "@/features/auth/providers/auth-provider";
import { VaultProvider } from "@/features/vault/providers/vault-provider";
import { queryClient } from "@/lib/query-client";
import { NAV_THEME } from "@/theme/navigation";

/** Every app-wide provider, in the order they must wrap the app. */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <VaultProvider>
            <ThemeProvider value={NAV_THEME}>
              <StatusBar style="light" />
              {children}
            </ThemeProvider>
          </VaultProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
