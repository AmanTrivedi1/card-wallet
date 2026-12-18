import { useEffect, useRef, useState } from "react";
import { STATEMENT_FILE_ERROR_MESSAGES } from "@/features/statements/statements.messages";
import type {
  PickedStatementFile,
  StatementFile,
  StatementFileError,
} from "@/features/statements/statements.types";
import {
  discardStatementFile,
  pickStatementFile,
} from "@/features/statements/utils/pick-statement-file";
import { validatePdfFile } from "@/features/statements/utils/validate-pdf";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

/**
 * Picks and checks one statement PDF. The cached copy lives only while the
 * screen is open: it is deleted when replaced, rejected or on unmount, which
 * also covers vault lock and sign-out because both unmount the screen.
 */
export function useStatementFile() {
  useSensitiveScreen();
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

  const checkPicked = async (picked: PickedStatementFile) => {
    const check = await validatePdfFile(picked);

    if (!check.ok || !isMountedRef.current) {
      discardStatementFile(picked);
    }

    if (!isMountedRef.current) {
      return;
    }

    if (check.ok) {
      keepFile(check.file);
    } else {
      setError(check.error);
    }
  };

  const chooseFile = async () => {
    if (isBusyRef.current) {
      return;
    }

    isBusyRef.current = true;
    setIsBusy(true);
    setError(undefined);

    try {
      const picked = await pickStatementFile();
      if (picked) {
        await checkPicked(picked);
      }
    } catch {
      if (isMountedRef.current) {
        setError("pickerFailed");
      }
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
    chooseFile: () => void chooseFile(),
  };
}

export type StatementFileState = ReturnType<typeof useStatementFile>;
