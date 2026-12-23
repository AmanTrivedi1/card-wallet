import type { ParsedStatement } from "@/features/statements/statements.types";
import { parseStatement } from "@/features/statements/parsing/parse-statement";
import { generateVaultKey, VaultDecryptError } from "@/features/vault/security/vault-crypto";
import { buildColumnPages } from "@/features/statements/__tests__/fixtures/column-statement.fixture";
import {
  decryptStatementPayload,
  fetchStatement,
  findStatementConflict,
  insertStatement,
  isTransientSaveError,
  replaceStatement,
  toStatementPayloadUpdate,
  toStatementRow,
} from "@/features/statements/services/statements.service";

type MockResult = { data: unknown; error: unknown };
let mockResult: MockResult = { data: null, error: null };

// Every query-builder call returns the builder; awaiting it yields `mockResult`.
jest.mock("@/lib/supabase", () => {
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "insert", "update", "delete", "eq", "or", "order", "returns"]) {
    builder[method] = () => builder;
  }
  builder.single = async () => mockResult;
  builder.maybeSingle = async () => mockResult;
  builder.then = (resolve: (value: MockResult) => unknown) => resolve(mockResult);
  return { supabase: { from: () => builder } };
});

const parsed = parseStatement(buildColumnPages());
if (!parsed.ok) {
  throw new Error("Fixture must parse");
}
const statement: ParsedStatement = parsed.statement;
const vaultKey = generateVaultKey();
const input = { statement, cardId: "card-1", fingerprint: "f".repeat(64) };

const record = (overrides: Record<string, unknown>) => ({
  id: "statement-1",
  card_id: "card-1",
  period_start: "2026-11-09",
  period_end: "2026-12-07",
  statement_date: "2026-12-07",
  due_date: "2026-12-27",
  fingerprint: "a".repeat(64),
  encrypted_payload: "cipher",
  payload_nonce: "nonce",
  key_version: 1,
  schema_version: 1,
  revision: 1,
  created_at: "2026-12-19T00:00:00Z",
  ...overrides,
});

describe("toStatementRow", () => {
  it("keeps amounts and transactions out of readable columns", () => {
    const row = toStatementRow(input, vaultKey, "user-1");
    const readable = JSON.stringify({ ...row, encrypted_payload: undefined });

    expect(readable).not.toContain("SAMPLE SPORTS STORE");
    expect(readable).not.toContain("129900");
    expect(row).toMatchObject({
      user_id: "user-1",
      card_id: "card-1",
      period_start: "2026-11-09",
      period_end: "2026-12-07",
      due_date: "2026-12-27",
      fingerprint: input.fingerprint,
    });
  });

  it("decrypts back to the statement's totals and transactions only with the vault key", () => {
    const row = toStatementRow(input, vaultKey, "user-1");
    const saved = {
      encryptedPayload: { ciphertext: row.encrypted_payload, nonce: row.payload_nonce },
    };

    expect(decryptStatementPayload(vaultKey, saved)).toMatchObject({
      totalDuePaise: statement.totalDuePaise,
      transactions: statement.transactions,
    });
    expect(() => decryptStatementPayload(generateVaultKey(), saved)).toThrow(VaultDecryptError);
  });
});

describe("toStatementPayloadUpdate", () => {
  it("re-encrypts the payload and keeps a row's category correction", () => {
    const payload = decryptStatementPayload(vaultKey, {
      encryptedPayload: (() => {
        const row = toStatementRow(input, vaultKey, "user-1");
        return { ciphertext: row.encrypted_payload, nonce: row.payload_nonce };
      })(),
    });
    const [first, ...rest] = payload.transactions;
    const update = toStatementPayloadUpdate(vaultKey, "user-1", {
      ...payload,
      transactions: [{ ...first!, categoryOverride: "travel" }, ...rest],
    });

    expect(update.user_id).toBe("user-1");
    expect(JSON.stringify(update)).not.toContain("SAMPLE SPORTS STORE");
    expect(
      decryptStatementPayload(vaultKey, {
        encryptedPayload: { ciphertext: update.encrypted_payload, nonce: update.payload_nonce },
      }).transactions[0]!.categoryOverride,
    ).toBe("travel");
  });
});

describe("isTransientSaveError", () => {
  it("retries network failures but not database or permission errors", () => {
    expect(isTransientSaveError(new TypeError("Network request failed"))).toBe(true);
    expect(isTransientSaveError({ message: "timeout", code: "" })).toBe(true);
    expect(isTransientSaveError({ code: "42501" })).toBe(false);
    expect(isTransientSaveError({ code: "23505" })).toBe(false);
    expect(isTransientSaveError({ code: "PGRST116" })).toBe(false);
  });
});

describe("findStatementConflict", () => {
  const query = {
    cardId: "card-1",
    periodStart: "2026-11-09",
    periodEnd: "2026-12-07",
    fingerprint: "f".repeat(64),
  };

  it.each([
    ["sameFile", [record({ fingerprint: "f".repeat(64), card_id: "card-2" })]],
    ["samePeriod", [record({})]],
    ["overlap", [record({ period_start: "2026-12-01", period_end: "2026-12-31" })]],
    ["none", [record({ period_start: "2026-12-08", period_end: "2027-01-07" })]],
    ["none", []],
  ])("reports %s", async (kind, data) => {
    mockResult = { data, error: null };

    await expect(findStatementConflict("user-1", query)).resolves.toMatchObject({ kind });
  });

  it("throws on query errors so the caller can retry", async () => {
    mockResult = { data: null, error: { message: "offline" } };

    await expect(findStatementConflict("user-1", query)).rejects.toEqual({ message: "offline" });
  });
});

describe("fetchStatement", () => {
  it("returns the saved statement, or null when it is missing or someone else's", async () => {
    mockResult = { data: record({}), error: null };
    await expect(fetchStatement("user-1", "statement-1")).resolves.toMatchObject({
      id: "statement-1",
      cardId: "card-1",
    });

    mockResult = { data: null, error: null };
    await expect(fetchStatement("user-1", "statement-1")).resolves.toBeNull();
  });
});

describe("writes", () => {
  const row = toStatementRow(input, vaultKey, "user-1");

  it("turns a unique-key clash into a duplicate result", async () => {
    mockResult = { data: null, error: { code: "23505" } };
    await expect(insertStatement(row)).resolves.toEqual({ ok: false, error: "duplicate" });

    mockResult = { data: null, error: { code: "42501" } };
    await expect(insertStatement(row)).rejects.toEqual({ code: "42501" });
  });

  it("reports a stale replacement when the revision moved on", async () => {
    mockResult = { data: null, error: null };
    await expect(replaceStatement({ id: "statement-1", revision: 1 }, row)).resolves.toEqual({
      ok: false,
      error: "stale",
    });

    mockResult = { data: record({ revision: 2 }), error: null };
    await expect(replaceStatement({ id: "statement-1", revision: 1 }, row)).resolves.toMatchObject({
      ok: true,
      statement: { revision: 2 },
    });
  });
});
