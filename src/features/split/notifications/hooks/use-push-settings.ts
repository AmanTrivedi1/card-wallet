import { useSplitUser } from "@/features/split/shared/use-split-user";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchIsGroupMuted,
  fetchPushSettings,
  savePushSettings,
  setGroupMuted,
} from "@/features/split/notifications/services/push-settings.service";

function useSavedChoice<T>(
  name: string,
  load: (userId: string, signal: AbortSignal) => Promise<T>,
  store: (userId: string, value: T) => Promise<void>,
) {
  const userId = useSplitUser()?.id ?? null;
  const queryClient = useQueryClient();
  const queryKey = ["split", userId, "notifications", name];
  const query = useQuery({
    queryKey,
    queryFn: userId ? ({ signal }) => load(userId, signal) : skipToken,
  });
  const mutation = useMutation({
    mutationFn: async (value: T) => {
      if (userId) await store(userId, value);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    value: mutation.isPending ? mutation.variables : query.data,
    save: mutation.mutate,
    isSaving: mutation.isPending,
    hasFailed: mutation.isError,
    isLoadingError: query.isLoadingError,
    isRetrying: query.isFetching,
    retry: () => void query.refetch(),
  };
}

export function usePushSettings() {
  return useSavedChoice("settings", fetchPushSettings, savePushSettings);
}

export function useGroupMute(groupId: string) {
  return useSavedChoice(
    groupId,
    (userId, signal) => fetchIsGroupMuted(userId, groupId, signal),
    (userId, isMuted: boolean) => setGroupMuted(userId, groupId, isMuted),
  );
}
