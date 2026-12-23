import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useVault } from "@/features/vault/hooks/use-vault";
import { statementQueryKeys } from "./statement-query-keys";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteStatementSettings,
  fetchSavedPassword,
} from "@/features/statements/services/statement-settings.service";

export function useSavedStatementPassword(cardId: string | null) {
  const { status } = useVault();
  const { user } = useAuth();
  const userId = status === "unlocked" && user ? user.id : null;

  return useQuery({
    queryKey: statementQueryKeys.savedPassword(userId, cardId),
    queryFn: userId && cardId ? () => fetchSavedPassword(userId, cardId) : skipToken,
  });
}

export function useForgetStatementPassword(cardId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [hasFailed, setHasFailed] = useState(false);
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (userId: string) => deleteStatementSettings(userId, cardId),
    onSuccess: (_, userId) =>
      queryClient.invalidateQueries({ queryKey: statementQueryKeys.savedPassword(userId, cardId) }),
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
