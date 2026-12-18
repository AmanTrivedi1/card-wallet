import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { STATEMENT_MIME_TYPE } from "@/features/statements/statements.constants";
import type { PickedStatementFile } from "@/features/statements/statements.types";

/**
 * Opens the system picker for one PDF. The picker copies it into the app cache,
 * so later steps can read it and the user's original stays untouched.
 * Returns `null` when the user cancels.
 */
export async function pickStatementFile(): Promise<PickedStatementFile | null> {
  const result = await getDocumentAsync({
    type: STATEMENT_MIME_TYPE,
    copyToCacheDirectory: true,
    multiple: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];

  return asset ? { uri: asset.uri, name: asset.name } : null;
}

/** Reads the checked file for the PDF engine. The copy stays local to the device. */
export function readStatementBase64(file: PickedStatementFile): Promise<string> {
  return new File(file.uri).base64();
}

/** Deletes the app's cached copy. Never touches files outside the app cache. */
export function discardStatementFile(file: PickedStatementFile) {
  if (!file.uri.startsWith(Paths.cache.uri)) {
    return;
  }

  try {
    const copy = new File(file.uri);
    if (copy.exists) {
      copy.delete();
    }
  } catch {
    // The OS clears its cache on its own. A failed cleanup must not block the user.
  }
}
