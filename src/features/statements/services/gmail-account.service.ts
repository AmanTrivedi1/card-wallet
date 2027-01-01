import { requestGoogleAccess, revokeGoogleAccess } from "@/lib/google-access";
import type { PickedStatementFile } from "@/features/statements/statements.types";
import {
  downloadStatementPdf,
  fetchGmailAddress,
  findStatementEmails,
  GmailAccessError,
} from "@/features/statements/services/gmail.service";
import {
  forgetGmailConnection,
  readGmailConnection,
  saveGmailConnection,
  type FoundEmail,
  type GmailConnection,
} from "@/lib/gmail-connection";

/** An email can show up in Gmail's search a little late. */
const SEARCH_OVERLAP_MS = 3 * 24 * 60 * 60 * 1000;

/** Returns false when the person leaves Google's page without allowing access. */
export async function connectGmail(userId: string): Promise<boolean> {
  const token = await requestGoogleAccess();
  if (!token) return false;

  const email = await fetchGmailAddress(token);
  const previous = await readGmailConnection(userId);
  await saveGmailConnection(
    previous?.email === email
      ? { ...previous, hasAccessEnded: false }
      : {
          userId,
          email,
          connectedAtMs: Date.now(),
          checkedAtMs: null,
          hasAccessEnded: false,
          found: [],
          handled: [],
        },
  );
  return true;
}

/** Returns how many statements were not known before. */
export async function checkGmail(userId: string): Promise<number> {
  const connection = await readGmailConnection(userId);
  if (!connection) return 0;
  const { email, connectedAtMs, checkedAtMs } = connection;
  const sinceMs = Math.max(connectedAtMs, (checkedAtMs ?? connectedAtMs) - SEARCH_OVERLAP_MS);
  try {
    const emails = await findStatementEmails(email, sinceMs);
    let newCount = 0;
    await updateConnection(userId, (current) => {
      if (current.email !== email) return {};
      const { found, handled } = current;
      const known = new Set([...found, ...handled].map(({ id }) => id));
      const added = emails.filter(({ id }) => !known.has(id));
      newCount = added.length;
      return {
        checkedAtMs: Date.now(),
        hasAccessEnded: false,
        found: [...added, ...found],
        handled: handled.filter(({ receivedAtMs }) => receivedAtMs >= sinceMs),
      };
    });
    return newCount;
  } catch (error) {
    if (error instanceof GmailAccessError) {
      await updateConnection(userId, (current) => ({
        hasAccessEnded: current.hasAccessEnded || current.email === email,
      }));
    }
    throw error;
  }
}

/** Takes an added or hidden statement off the list for good. */
export async function finishFoundEmail(userId: string, emailId: string): Promise<void> {
  await updateConnection(userId, ({ found, handled }) => ({
    found: found.filter(({ id }) => id !== emailId),
    handled: [
      ...handled,
      ...found.flatMap(({ id, receivedAtMs }) => (id === emailId ? [{ id, receivedAtMs }] : [])),
    ],
  }));
}

/** Puts a statement that was just hidden back on the list. */
export async function restoreFoundEmail(userId: string, email: FoundEmail): Promise<void> {
  await updateConnection(userId, ({ found, handled }) => ({
    found: [...found.filter(({ id }) => id !== email.id), email].sort(
      (a, b) => b.receivedAtMs - a.receivedAtMs,
    ),
    handled: handled.filter(({ id }) => id !== email.id),
  }));
}

export async function downloadFoundStatement(
  userId: string,
  emailId: string,
): Promise<PickedStatementFile> {
  const connection = await readGmailConnection(userId);
  if (!connection?.found.some(({ id }) => id === emailId)) {
    throw new Error("This statement is no longer on the list.");
  }
  return downloadStatementPdf(connection.email, emailId);
}

let lastUpdate: Promise<void> = Promise.resolve();

/**
 * Runs one change at a time, so two never overwrite each other. A connection removed by a logout or
 * disconnect in the meantime stays removed.
 */
function updateConnection(
  userId: string,
  change: (current: GmailConnection) => Partial<GmailConnection>,
): Promise<void> {
  const update = lastUpdate.then(async () => {
    const current = await readGmailConnection(userId);
    if (current) await saveGmailConnection({ ...current, ...change(current) });
  });
  lastUpdate = update.catch(() => undefined);
  return update;
}

/** The phone forgets the account even when Google can't be reached. */
export async function disconnectGmail(connection: GmailConnection): Promise<void> {
  await forgetGmailConnection();
  await revokeGoogleAccess(connection.email).catch(() => undefined);
}
