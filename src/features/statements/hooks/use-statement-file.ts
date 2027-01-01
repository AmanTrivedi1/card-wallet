import { useEffect, useRef, useState } from "react";
import { validatePdfFile } from "@/features/statements/utils/validate-pdf";
import { STATEMENT_FILE_ERROR_MESSAGES } from "@/features/statements/statements.messages";
import { downloadFoundStatement } from "@/features/statements/services/gmail-account.service";
import { takeSharedStatement } from "@/features/statements/services/shared-statement.service";
import {
  discardStatementFile,
  pickStatementFile,
} from "@/features/statements/utils/statement-file";
import type {
  PickedStatementFile,
  StatementFile,
  StatementFileError,
} from "@/features/statements/statements.types";

/**
 * Picks, downloads or receives one statement PDF and checks it. The cached copy lives only while the
 * screen is open: it is deleted when replaced, rejected or on unmount, which
 * also covers vault lock and sign-out because both unmount the screen.
 * `chooseFile`, `openEmail` and `openShared` resolve with the newly accepted file, or `null`.
 */
export function useStatementFile() {
  const [file, setFile] = useState<StatementFile | null>(null);
  const [error, setError] = useState<StatementFileError>();
  const [isBusy, setIsBusy] = useState(false);
  const fileRef = useRef<StatementFile | null>(null);
  const isBusyRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      if (fileRef.current) {
        discardStatementFile(fileRef.current);
        fileRef.current = null;
      }
    };
  }, []);

  const keepFile = (next: StatementFile) => {
    const previous = fileRef.current;
    if (previous && previous.uri !== next.uri) {
      discardStatementFile(previous);
    }
    fileRef.current = next;
    setFile(next);
  };

  const checkPicked = async (picked: PickedStatementFile): Promise<StatementFile | null> => {
    const check = await validatePdfFile(picked);

    if (!check.ok || !isMountedRef.current) {
      discardStatementFile(picked);
    }

    if (!isMountedRef.current) {
      return null;
    }

    if (!check.ok) {
      setError(check.error);
      return null;
    }

    keepFile(check.file);
    return check.file;
  };

  const openFile = async (
    getFile: () => Promise<PickedStatementFile | null>,
    failure: StatementFileError,
  ): Promise<StatementFile | null> => {
    if (isBusyRef.current) {
      return null;
    }

    isBusyRef.current = true;
    setIsBusy(true);
    setError(undefined);

    try {
      const picked = await getFile();
      return picked ? await checkPicked(picked) : null;
    } catch {
      if (isMountedRef.current) {
        setError(failure);
      }
      return null;
    } finally {
      isBusyRef.current = false;
      if (isMountedRef.current) {
        setIsBusy(false);
      }
    }
  };

  return {
    file,
    error: error ? STATEMENT_FILE_ERROR_MESSAGES[error] : undefined,
    isBusy,
    chooseFile: () => openFile(pickStatementFile, "pickerFailed"),
    openEmail: (userId: string, emailId: string) =>
      openFile(() => downloadFoundStatement(userId, emailId), "downloadFailed"),
    openShared: () => openFile(takeSharedStatement, "unreadable"),
  };
}
