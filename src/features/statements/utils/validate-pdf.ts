import { File, FileMode, type FileHandle } from "expo-file-system";
import {
  MAX_STATEMENT_FILE_BYTES,
  PDF_HEADER,
  PDF_HEADER_SEARCH_BYTES,
} from "@/features/statements/statements.constants";
import type {
  PickedStatementFile,
  StatementFileCheck,
  StatementFileError,
} from "@/features/statements/statements.types";

const PDF_HEADER_BYTES = Array.from(PDF_HEADER, (char) => char.charCodeAt(0));

export function hasPdfHeader(bytes: Uint8Array): boolean {
  const lastStart = Math.min(bytes.length, PDF_HEADER_SEARCH_BYTES) - PDF_HEADER_BYTES.length;

  for (let start = 0; start <= lastStart; start++) {
    if (PDF_HEADER_BYTES.every((byte, index) => bytes[start + index] === byte)) {
      return true;
    }
  }

  return false;
}

export function getPdfFileError(sizeBytes: number, header: Uint8Array): StatementFileError | null {
  if (sizeBytes <= 0) {
    return "empty";
  }

  if (sizeBytes > MAX_STATEMENT_FILE_BYTES) {
    return "tooLarge";
  }

  return hasPdfHeader(header) ? null : "notPdf";
}

/**
 * Reads only the file size and its first kilobyte. Full parsing happens later
 * in the PDF engine, which confirms the rest of the structure.
 */
export async function validatePdfFile(picked: PickedStatementFile): Promise<StatementFileCheck> {
  let handle: FileHandle | undefined;

  try {
    const file = new File(picked.uri);

    if (!file.exists) {
      return { ok: false, error: "unreadable" };
    }

    handle = file.open(FileMode.ReadOnly);
    const sizeBytes = handle.size ?? 0;
    const header =
      sizeBytes > 0
        ? await handle.readBytes(Math.min(sizeBytes, PDF_HEADER_SEARCH_BYTES))
        : new Uint8Array();
    const error = getPdfFileError(sizeBytes, header);

    return error ? { ok: false, error } : { ok: true, file: { ...picked, sizeBytes } };
  } catch {
    return { ok: false, error: "unreadable" };
  } finally {
    handle?.close();
  }
}
