import { focusManager, QueryClient, type QueryObserverResult } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

queryClient.setQueryDefaults(["split"], {
  staleTime: Infinity,
  refetchOnMount: "always",
  refetchOnWindowFocus: "always",
});

export function isOutdated(query: Pick<QueryObserverResult, "isStale" | "isFetchedAfterMount">) {
  return query.isStale && !query.isFetchedAfterMount;
}

if (Platform.OS !== "web") {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener("change", (state) => {
      handleFocus(state === "active");
    });
    return () => subscription.remove();
  });
}
