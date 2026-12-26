import {
  isSingleStatementQuery,
  statementQueryKeys,
} from "@/features/statements/hooks/statement-query-keys";

describe("statementQueryKeys", () => {
  it("scopes every statement query under the user's prefix", () => {
    const prefix = statementQueryKeys.statements("user-1");

    expect(statementQueryKeys.cardStatements("user-1", "card-1").slice(0, 2)).toEqual(prefix);
    expect(statementQueryKeys.dueStatements("user-1", "2026-12-20").slice(0, 2)).toEqual(prefix);
    expect(statementQueryKeys.statement("user-1", "statement-1").slice(0, 2)).toEqual(prefix);
    expect(statementQueryKeys.statements("user-2")).not.toEqual(prefix);
  });

  it("tells single-statement queries apart from lists", () => {
    expect(isSingleStatementQuery(statementQueryKeys.statement("user-1", "statement-1"))).toBe(
      true,
    );
    expect(isSingleStatementQuery(statementQueryKeys.cardStatements("user-1", "card-1"))).toBe(
      false,
    );
  });
});
