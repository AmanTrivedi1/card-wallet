import { useAuth } from "@/features/auth/hooks/use-auth";
import { useVault } from "@/features/vault/hooks/use-vault";
import { isSingleStatementQuery, statementQueryKeys } from "./statement-query-keys";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteStatement,
  fetchAllStatements,
  fetchStatement,
  fetchStatements,
  fetchStatementsDueFrom,
} from "@/features/statements/services/statements.service";

function useStatementOwner() {
  const { status } = useVault();
  const { user } = useAuth();
  return status === "unlocked" && user ? user.id : null;
}

export function useAllStatements() {
  const userId = useStatementOwner();
  return useQuery({
    queryKey: statementQueryKeys.allStatements(userId),
    queryFn: userId ? () => fetchAllStatements(userId) : skipToken,
  });
}

export function useStatementsDueFrom(from: string) {
  const userId = useStatementOwner();
  return useQuery({
    queryKey: statementQueryKeys.dueStatements(userId, from),
    queryFn: userId ? () => fetchStatementsDueFrom(userId, from) : skipToken,
  });
}

export function useCardStatements(cardId: string) {
  const userId = useStatementOwner();
  return useQuery({
    queryKey: statementQueryKeys.cardStatements(userId, cardId),
    queryFn: userId ? () => fetchStatements(userId, cardId) : skipToken,
  });
}

export function useStatement(statementId: string) {
  const userId = useStatementOwner();
  return useQuery({
    queryKey: statementQueryKeys.statement(userId, statementId),
    queryFn: userId ? () => fetchStatement(userId, statementId) : skipToken,
  });
}

export function useDeleteStatement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: ({ statementId, userId }: { statementId: string; userId: string }) =>
      deleteStatement(statementId, userId),
    onSuccess: (_, { userId }) =>
      queryClient.invalidateQueries({
        queryKey: statementQueryKeys.statements(userId),
        predicate: ({ queryKey }) => !isSingleStatementQuery(queryKey),
      }),
  });

  return {
    isPending,
    remove: (statementId: string) => {
      if (!user) {
        throw new Error("No signed-in user.");
      }
      return mutateAsync({ statementId, userId: user.id });
    },
  };
}
