export const statementQueryKeys = {
  statements: (userId: string | null) => ["statements", userId] as const,
  allStatements: (userId: string | null) => ["statements", userId, "all"] as const,
  dueStatements: (userId: string | null, from: string) =>
    ["statements", userId, "due", from] as const,
  cardStatements: (userId: string | null, cardId: string) =>
    ["statements", userId, "card", cardId] as const,
  statement: (userId: string | null, statementId: string) =>
    ["statements", userId, "statement", statementId] as const,
  merchantPreferences: (userId: string | null) => ["merchant-preferences", userId] as const,
  savedPasswords: (userId: string | null) => ["statement-settings", userId] as const,
  gmail: (userId: string | null) => ["gmail", userId] as const,
  gmailCheck: (userId: string | null) => ["gmail-check", userId] as const,
};

export function isSingleStatementQuery(queryKey: readonly unknown[]): boolean {
  return queryKey[2] === "statement";
}
