import { focusManager, QueryClient } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

/**
 * The app's single TanStack Query client: caching, loading and refetching of
 * server data (cards, bills). Provided to the app in src/providers/app-providers.tsx.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Supabase calls rarely fail transiently; one retry is enough.
      retry: 1,
      // Treat data as fresh for 30 s to avoid refetching on every screen change.
      staleTime: 30_000,
    },
  },
});

// React Native has no window focus event: refetch stale data when the app
// returns to the foreground instead. The web build keeps the default behavior.
if (Platform.OS !== "web") {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener("change", (state) => {
      handleFocus(state === "active");
    });
    return () => subscription.remove();
  });
}
