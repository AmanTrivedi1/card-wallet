import { z } from "zod";
import { File, Paths } from "expo-file-system";
import type { FoundEmail } from "@/lib/gmail-connection";
import { clearGoogleToken, getGoogleToken } from "@/lib/google-access";
import type { PickedStatementFile } from "@/features/statements/statements.types";
import { MAX_STATEMENT_FILE_BYTES } from "@/features/statements/statements.constants";

const MAILBOX_URL = "https://gmail.googleapis.com/gmail/v1/users/me";
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_EMAILS = 25;
const MAX_SUBJECT_LENGTH = 100;
const ACCESS_REFUSED = 401;
const NO_CONTENT = 204;
const STATEMENT_WORDS = 'has:attachment filename:pdf subject:statement "credit card"';

/** Leaves out the email text, so it never reaches the phone. */
const PART_FIELDS = "filename,mimeType,body(attachmentId,size)";
const EMAIL_FIELDS = `id,internalDate,payload(headers,${PART_FIELDS},parts(${PART_FIELDS},parts(${PART_FIELDS},parts(${PART_FIELDS}))))`;

export class GmailAccessError extends Error {}

type EmailPart = {
  filename?: string;
  mimeType?: string;
  body?: { attachmentId?: string; size?: number };
  parts?: EmailPart[];
};

const partSchema: z.ZodType<EmailPart> = z.object({
  filename: z.string().optional(),
  mimeType: z.string().optional(),
  body: z.object({ attachmentId: z.string().optional(), size: z.number().optional() }).optional(),
  parts: z.lazy(() => z.array(partSchema)).optional(),
});

const profileSchema = z.object({ emailAddress: z.email() });
const listSchema = z.object({ messages: z.array(z.object({ id: z.string() })).default([]) });
const attachmentSchema = z.object({ data: z.string() });
const emailSchema = z.object({
  id: z.string(),
  internalDate: z.coerce.number(),
  payload: z.intersection(
    partSchema,
    z.object({ headers: z.array(z.object({ name: z.string(), value: z.string() })).default([]) }),
  ),
});

async function readMailbox<T>(
  token: string,
  path: string,
  schema: z.ZodType<T>,
  query: Record<string, string> = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${MAILBOX_URL}/${path}?${new URLSearchParams(query)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });
    if (response.status === ACCESS_REFUSED) throw new GmailAccessError();
    if (!response.ok) throw new Error("Gmail is unavailable.");
    return schema.parse(response.status === NO_CONTENT ? {} : await response.json());
  } finally {
    clearTimeout(timeout);
  }
}

function findPdf(part: EmailPart): { attachmentId: string; name: string } | null {
  const name = part.filename ?? "";
  const { attachmentId, size = 0 } = part.body ?? {};
  const isPdf = part.mimeType === "application/pdf" || /\.pdf$/i.test(name);
  if (attachmentId && isPdf && size <= MAX_STATEMENT_FILE_BYTES) return { attachmentId, name };
  for (const child of part.parts ?? []) {
    const pdf = findPdf(child);
    if (pdf) return pdf;
  }
  return null;
}

const readEmail = (token: string, id: string) =>
  readMailbox(token, `messages/${encodeURIComponent(id)}`, emailSchema, { fields: EMAIL_FIELDS });

export async function fetchGmailAddress(token: string): Promise<string> {
  const profile = await readMailbox(token, "profile", profileSchema, { fields: "emailAddress" });
  return profile.emailAddress;
}

/** Google can hand out a token that has just ended, so a refused one is replaced once. */
async function withToken<T>(email: string, read: (token: string) => Promise<T>): Promise<T> {
  const token = await getGoogleToken(email);
  if (!token) throw new GmailAccessError();
  try {
    return await read(token);
  } catch (error) {
    if (!(error instanceof GmailAccessError)) throw error;
    await clearGoogleToken(token);
    const fresh = await getGoogleToken(email);
    if (!fresh) throw error;
    return read(fresh);
  }
}

export function findStatementEmails(email: string, sinceMs: number): Promise<FoundEmail[]> {
  return withToken(email, (token) => searchStatementEmails(token, sinceMs));
}

async function searchStatementEmails(token: string, sinceMs: number): Promise<FoundEmail[]> {
  const { messages } = await readMailbox(token, "messages", listSchema, {
    q: `${STATEMENT_WORDS} after:${Math.floor(sinceMs / 1000)}`,
    maxResults: String(MAX_EMAILS),
    fields: "messages/id",
  });
  const emails = await Promise.all(messages.map(({ id }) => readEmail(token, id)));

  return emails.flatMap(({ id, internalDate, payload }) => {
    if (!findPdf(payload)) return [];
    const subject = payload.headers.find(({ name }) => name.toLowerCase() === "subject")?.value;
    return [
      { id, subject: subject?.slice(0, MAX_SUBJECT_LENGTH) ?? "", receivedAtMs: internalDate },
    ];
  });
}

/** Saves the PDF in the app cache, like a picked file. The import deletes it. */
export function downloadStatementPdf(email: string, id: string): Promise<PickedStatementFile> {
  return withToken(email, (token) => savePdf(token, id));
}

async function savePdf(token: string, emailId: string): Promise<PickedStatementFile> {
  const { payload } = await readEmail(token, emailId);
  const pdf = findPdf(payload);
  if (!pdf) throw new Error("This email has no PDF.");

  const path = `messages/${encodeURIComponent(emailId)}/attachments/${encodeURIComponent(pdf.attachmentId)}`;
  const { data } = await readMailbox(token, path, attachmentSchema, { fields: "data" });
  const file = new File(Paths.cache, `gmail-${emailId.replace(/\W/g, "")}.pdf`);
  await file.write(data.replaceAll("-", "+").replaceAll("_", "/"), { encoding: "base64" });
  return { uri: file.uri, name: pdf.name, emailId };
}
