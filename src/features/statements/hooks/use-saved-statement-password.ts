import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { statementQueryKeys } from "./statement-query-keys";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteStatementSettings,
  fetchSavedPasswords,
} from "@/features/statements/services/statement-settings.service";

export function useSavedStatementPasswords() {
  const userId = useUnlockedUserId();

  return useQuery({
    queryKey: statementQueryKeys.savedPasswords(userId),
    queryFn: userId ? () => fetchSavedPasswords(userId) : skipToken,
  });
}

export function useForgetStatementPassword(cardId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [hasFailed, setHasFailed] = useState(false);
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (userId: string) => deleteStatementSettings(userId, cardId),
    onSuccess: (_, userId) =>
      queryClient.invalidateQueries({ queryKey: statementQueryKeys.savedPasswords(userId) }),
  });

  return {
    isPending,
    hasFailed,
    forget: async () => {
      setHasFailed(false);
      try {
        if (!user) throw new Error("No signed-in user.");
        await mutateAsync(user.id);
      } catch {
        setHasFailed(true);
      }
    },
  };
}
