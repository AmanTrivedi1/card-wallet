import { z } from "zod";
import * as SecureStore from "expo-secure-store";

const STORAGE_KEY = "gmail-connection";

const foundEmailSchema = z.object({
  id: z.string(),
  subject: z.string(),
  receivedAtMs: z.number(),
});

const connectionSchema = z.object({
  userId: z.string(),
  email: z.email(),
  connectedAtMs: z.number(),
  checkedAtMs: z.number().nullable(),
  hasAccessEnded: z.boolean(),
  found: z.array(foundEmailSchema).default([]),
  handled: z.array(foundEmailSchema.omit({ subject: true })).default([]),
});

export type FoundEmail = z.infer<typeof foundEmailSchema>;
export type GmailConnection = z.infer<typeof connectionSchema>;

export async function readGmailConnection(userId: string): Promise<GmailConnection | null> {
  const saved = await SecureStore.getItemAsync(STORAGE_KEY);
  if (!saved) return null;
  try {
    const connection = connectionSchema.parse(JSON.parse(saved));
    return connection.userId === userId ? connection : null;
  } catch {
    return null;
  }
}

export function saveGmailConnection(connection: GmailConnection): Promise<void> {
  return SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(connection));
}

export function forgetGmailConnection(): Promise<void> {
  return SecureStore.deleteItemAsync(STORAGE_KEY);
}
