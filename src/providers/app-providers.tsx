import { QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "@/features/auth/providers/auth-provider";
import { VaultProvider } from "@/features/vault/providers/vault-provider";
import { queryClient } from "@/lib/query-client";
import { AppThemeProvider } from "@/theme/theme-provider";

/** Every app-wide provider, in the order they must wrap the app. */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <VaultProvider>
            <AppThemeProvider>{children}</AppThemeProvider>
          </VaultProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
