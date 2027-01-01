import type { PropsWithChildren } from "react";
import { queryClient } from "@/lib/query-client";
import { AppThemeProvider } from "@/theme/theme-provider";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "@/features/auth/providers/auth-provider";
import { VaultProvider } from "@/features/vault/providers/vault-provider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <GestureHandlerRootView>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <VaultProvider>
              <AppThemeProvider>{children}</AppThemeProvider>
            </VaultProvider>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
