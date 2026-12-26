import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { EncryptedData } from "@/features/vault/vault.types";
import type { ParsedStatement } from "@/features/statements/statements.types";
import { decryptText, encryptText } from "@/features/vault/security/vault-crypto";
import {
  APP_CATEGORIES,
  STATEMENT_PAYLOAD_VERSION,
  TRANSACTION_KINDS,
} from "@/features/statements/statements.constants";

const statementRecordSchema = z.object({
  id: z.string(),
  card_id: z.string(),
  period_start: z.string().nullable(),
  period_end: z.string(),
  statement_date: z.string(),
  due_date: z.string(),
  fingerprint: z.string(),
  encrypted_payload: z.string(),
  payload_nonce: z.string(),
  revision: z.number().int(),
  created_at: z.string(),
});

export type SavedStatement = {
  id: string;
  cardId: string;
  periodStart: string | null;
  periodEnd: string;
  statementDate: string;
  dueDate: string;
  fingerprint: string;
  encryptedPayload: EncryptedData;
  revision: number;
  createdAt: string;
};

export type StatementSaveInput = {
  statement: ParsedStatement;
  cardId: string;
  fingerprint: string;
};

export type StatementConflict =
  | { kind: "none" }
  | { kind: "sameFile"; existing: SavedStatement }
  | { kind: "samePeriod"; existing: SavedStatement }
  | { kind: "overlap"; existing: SavedStatement };

const STATEMENT_COLUMNS =
  "id, card_id, period_start, period_end, statement_date, due_date, fingerprint, encrypted_payload, payload_nonce, key_version, schema_version, revision, created_at";

const CURRENT_KEY_VERSION = 1;
const UNIQUE_VIOLATION = "23505";
const DATABASE_ERROR_CODE = /^(?:[0-9A-Z]{5}|PGRST\d+)$/;

const ledgerSchema = z.object({
  openingPaise: z.number().int(),
  debitsPaise: z.number().int(),
  creditsPaise: z.number().int(),
  closingPaise: z.number().int(),
});

const transactionSchema = z.object({
  id: z.string(),
  date: z.string(),
  description: z.string(),
  category: z.string().nullable(),
  amountPaise: z.number().int().nonnegative(),
  direction: z.enum(["debit", "credit"]),
  kind: z.enum(TRANSACTION_KINDS),
  source: z.object({ page: z.number().int(), line: z.number().int() }),
  categoryOverride: z.enum(APP_CATEGORIES).optional(),
});

const payloadSchema = z.object({
  v: z.literal(STATEMENT_PAYLOAD_VERSION),
  issuerName: z.string().nullable(),
  cardLastFour: z.string(),
  totalDuePaise: z.number().int(),
  minimumDuePaise: z.number().int().nullable(),
  ledger: ledgerSchema.nullable(),
  verification: z.enum(["reconciled", "unverified"]),
  transactions: z.array(transactionSchema),
});

export type StatementPayload = Omit<z.infer<typeof payloadSchema>, "v">;

function toSavedStatement(data: unknown): SavedStatement {
  const record = statementRecordSchema.parse(data);
  return {
    id: record.id,
    cardId: record.card_id,
    periodStart: record.period_start,
    periodEnd: record.period_end,
    statementDate: record.statement_date,
    dueDate: record.due_date,
    fingerprint: record.fingerprint,
    encryptedPayload: { ciphertext: record.encrypted_payload, nonce: record.payload_nonce },
    revision: record.revision,
    createdAt: record.created_at,
  };
}

function encryptPayload(vaultKey: Uint8Array, payload: StatementPayload) {
  const versioned: z.infer<typeof payloadSchema> = { v: STATEMENT_PAYLOAD_VERSION, ...payload };
  const encrypted = encryptText(vaultKey, JSON.stringify(versioned));
  return {
    encrypted_payload: encrypted.ciphertext,
    payload_nonce: encrypted.nonce,
    key_version: CURRENT_KEY_VERSION,
    schema_version: STATEMENT_PAYLOAD_VERSION,
  };
}

export function toStatementRow(
  { statement, cardId, fingerprint }: StatementSaveInput,
  vaultKey: Uint8Array,
  userId: string,
) {
  return {
    user_id: userId,
    card_id: cardId,
    period_start: statement.periodStart,
    period_end: statement.periodEnd,
    statement_date: statement.statementDate,
    due_date: statement.dueDate,
    fingerprint,
    ...encryptPayload(vaultKey, {
      issuerName: statement.issuerName,
      cardLastFour: statement.cardLastFour,
      totalDuePaise: statement.totalDuePaise,
      minimumDuePaise: statement.minimumDuePaise,
      ledger: statement.ledger,
      verification: statement.verification,
      transactions: statement.transactions,
    }),
  };
}

export type EncryptedStatementRow = ReturnType<typeof toStatementRow>;

export function toStatementPayloadUpdate(
  vaultKey: Uint8Array,
  userId: string,
  payload: StatementPayload,
) {
  return { user_id: userId, ...encryptPayload(vaultKey, payload) };
}

export type StatementPayloadUpdate = ReturnType<typeof toStatementPayloadUpdate>;

export function decryptStatementPayload(
  vaultKey: Uint8Array,
  saved: Pick<SavedStatement, "encryptedPayload">,
): StatementPayload {
  const { v: _version, ...payload } = payloadSchema.parse(
    JSON.parse(decryptText(vaultKey, saved.encryptedPayload)),
  );
  return payload;
}

export function isTransientSaveError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return !(typeof code === "string" && DATABASE_ERROR_CODE.test(code));
}

const isUniqueViolation = (error: unknown) =>
  (error as { code?: unknown } | null)?.code === UNIQUE_VIOLATION;

export async function fetchStatements(userId: string, cardId: string): Promise<SavedStatement[]> {
  const { data, error } = await supabase
    .from("statements")
    .select(STATEMENT_COLUMNS)
    .eq("user_id", userId)
    .eq("card_id", cardId)
    .order("period_end", { ascending: false });

  if (error) {
    throw error;
  }
  return data.map(toSavedStatement);
}

export async function fetchAllStatements(userId: string): Promise<SavedStatement[]> {
  const { data, error } = await supabase
    .from("statements")
    .select(STATEMENT_COLUMNS)
    .eq("user_id", userId)
    .order("period_end", { ascending: false });

  if (error) {
    throw error;
  }
  return data.map(toSavedStatement);
}

export async function fetchStatementsDueFrom(
  userId: string,
  from: string,
): Promise<SavedStatement[]> {
  const { data, error } = await supabase
    .from("statements")
    .select(STATEMENT_COLUMNS)
    .eq("user_id", userId)
    .gte("due_date", from)
    .order("due_date", { ascending: true })
    .order("id");

  if (error) {
    throw error;
  }
  return data.map(toSavedStatement);
}

export async function fetchStatement(
  userId: string,
  statementId: string,
): Promise<SavedStatement | null> {
  const { data, error } = await supabase
    .from("statements")
    .select(STATEMENT_COLUMNS)
    .eq("user_id", userId)
    .eq("id", statementId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data ? toSavedStatement(data) : null;
}

export async function findStatementConflict(
  userId: string,
  {
    cardId,
    periodStart,
    periodEnd,
    fingerprint,
  }: {
    cardId: string;
    periodStart: string | null;
    periodEnd: string;
    fingerprint: string;
  },
): Promise<StatementConflict> {
  const earliest = periodStart ?? periodEnd;
  const { data, error } = await supabase
    .from("statements")
    .select(STATEMENT_COLUMNS)
    .eq("user_id", userId)
    .or(`fingerprint.eq.${fingerprint},and(card_id.eq.${cardId},period_end.gte.${earliest})`);

  if (error) {
    throw error;
  }

  const saved = data.map(toSavedStatement);
  const sameFile = saved.find((statement) => statement.fingerprint === fingerprint);
  if (sameFile) {
    return { kind: "sameFile", existing: sameFile };
  }

  const onCard = saved.filter((statement) => statement.cardId === cardId);
  const samePeriod = onCard.find((statement) => statement.periodEnd === periodEnd);
  if (samePeriod) {
    return { kind: "samePeriod", existing: samePeriod };
  }

  const overlap = onCard.find(
    (statement) => (statement.periodStart ?? statement.periodEnd) <= periodEnd,
  );
  return overlap ? { kind: "overlap", existing: overlap } : { kind: "none" };
}

export type StatementWriteResult<E> =
  { ok: true; statement: SavedStatement } | { ok: false; error: E };

export async function insertStatement(
  row: EncryptedStatementRow,
): Promise<StatementWriteResult<"duplicate">> {
  const { data, error } = await supabase
    .from("statements")
    .insert(row)
    .select(STATEMENT_COLUMNS)
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "duplicate" };
    }
    throw error;
  }
  return { ok: true, statement: toSavedStatement(data) };
}

export async function replaceStatement(
  existing: Pick<SavedStatement, "id" | "revision">,
  row: EncryptedStatementRow | StatementPayloadUpdate,
): Promise<StatementWriteResult<"stale">> {
  const { data, error } = await supabase
    .from("statements")
    .update({ ...row, revision: existing.revision + 1 })
    .eq("user_id", row.user_id)
    .eq("id", existing.id)
    .eq("revision", existing.revision)
    .select(STATEMENT_COLUMNS)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data ? { ok: true, statement: toSavedStatement(data) } : { ok: false, error: "stale" };
}

export async function deleteStatement(statementId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from("statements")
    .delete()
    .eq("user_id", userId)
    .eq("id", statementId);

  if (error) {
    throw error;
  }
}
