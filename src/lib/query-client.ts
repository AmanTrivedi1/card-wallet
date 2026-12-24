import { AppState, Platform } from "react-native";
import { isOffline, subscribeToConnection } from "./connection";
import { focusManager, QueryClient, type QueryObserverResult } from "@tanstack/react-query";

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

subscribeToConnection(() => {
  if (isOffline()) return;
  void queryClient.refetchQueries({
    type: "active",
    predicate: ({ state }) => state.status === "error",
  });
});

export function isOutdated(query: Pick<QueryObserverResult, "isStale" | "isFetchedAfterMount">) {
  return query.isStale && !query.isFetchedAfterMount;
}

type PagedQuery = {
  isFetchNextPageError: boolean;
  fetchNextPage: () => Promise<unknown>;
  refetch: () => Promise<unknown>;
};

export function retryPage(query: PagedQuery) {
  void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch());
}

if (Platform.OS !== "web") {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener("change", (state) => {
      handleFocus(state === "active");
    });
    return () => subscription.remove();
  });
}
