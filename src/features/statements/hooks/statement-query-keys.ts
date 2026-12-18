/** Query keys are scoped to the signed-in user so accounts never share cached data. */
export const statementQueryKeys = {
  statements: (userId: string | null) => ["statements", userId] as const,
  savedPassword: (userId: string | null, cardId: string | null) =>
    ["statement-settings", userId, cardId] as const,
};
