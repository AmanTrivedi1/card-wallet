import { randomUUID } from "expo-crypto";
import { File, Paths } from "expo-file-system";
import { readSharedContent } from "@/lib/shared-content";
import type { PickedStatementFile } from "@/features/statements/statements.types";

let waiting: Promise<PickedStatementFile> | null = null;

export function hasSharedStatement() {
  return waiting !== null;
}

export function receiveSharedStatement() {
  waiting = readSharedContent(async ([shared]) => {
    if (!shared?.contentUri) throw new Error("The shared file is missing.");
    const file = new File(shared.contentUri);
    await file.move(new File(Paths.cache, `shared-${randomUUID()}.pdf`));
    return { uri: file.uri, name: shared.originalName ?? file.name };
  });
}

export async function takeSharedStatement(): Promise<PickedStatementFile | null> {
  const statement = waiting;
  waiting = null;
  return statement;
}
