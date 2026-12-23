import { useEffect, useRef, useState } from "react";
import { useStatementFile } from "./use-statement-file";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { useSavedStatementPassword } from "./use-saved-statement-password";
import { usePdfExtractor } from "@/features/statements/pdf/use-pdf-extractor";
import { parseStatement } from "@/features/statements/parsing/parse-statement";
import { readStatementBase64 } from "@/features/statements/utils/statement-file";
import type { StatementPasswordValues } from "@/features/statements/statements.schemas";
import { fingerprintStatement } from "@/features/statements/utils/statement-fingerprint";
import { decryptStatementPassword } from "@/features/statements/services/statement-settings.service";
import type {
  ParsedStatement,
  StatementFile,
  StatementImportError,
} from "@/features/statements/statements.types";

export type StatementPasswordError = "wrong" | "savedWrong";

export type StatementImportState =
  | { step: "idle" }
  | { step: "reading"; file: StatementFile; page: number; pageCount: number }
  | {
      step: "locked";
      file: StatementFile;
      passwordError: StatementPasswordError | null;
      isSheetOpen: boolean;
    }
  | { step: "parsed"; file: StatementFile; statement: ParsedStatement; fingerprint: string }
  | { step: "failed"; file: StatementFile; error: StatementImportError };

const RETRYABLE_ERRORS: readonly StatementImportError[] = [
  "unreadable",
  "timeout",
  "unavailable",
  "failed",
];

export function useStatementImport(cardId: string | null) {
  useSensitiveScreen();
  const files = useStatementFile();
  const extractor = usePdfExtractor();
  const { getVaultKey } = useVault();
  const { data: savedPassword } = useSavedStatementPassword(cardId);
  const [state, setState] = useState<StatementImportState>({ step: "idle" });
  const requestRef = useRef(0);
  const rememberedPasswordRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      requestRef.current += 1;
      rememberedPasswordRef.current = null;
    },
    [],
  );

  const decryptSavedPassword = () => {
    try {
      return savedPassword ? decryptStatementPassword(getVaultKey(), savedPassword) : undefined;
    } catch {
      return undefined;
    }
  };

  const read = async (file: StatementFile, typed?: StatementPasswordValues) => {
    const request = ++requestRef.current;
    const isCurrent = () => request === requestRef.current;
    rememberedPasswordRef.current = null;
    setState({ step: "reading", file, page: 0, pageCount: 0 });

    const saved = typed ? undefined : decryptSavedPassword();
    const password = typed?.password ?? saved;
    let data: string;
    let fingerprint: string;
    try {
      data = await readStatementBase64(file);
      fingerprint = fingerprintStatement(getVaultKey(), data);
    } catch {
      if (isCurrent()) {
        setState({ step: "failed", file, error: "unreadable" });
      }
      return;
    }
    if (!isCurrent()) {
      return;
    }

    const result = await extractor.extract({
      data,
      password,
      onProgress: (page, pageCount) => {
        if (isCurrent()) {
          setState({ step: "reading", file, page, pageCount });
        }
      },
    });
    if (!isCurrent()) {
      return;
    }

    switch (result.status) {
      case "done": {
        const parsed = parseStatement(result.pages);
        if (parsed.ok && typed?.shouldRemember) {
          rememberedPasswordRef.current = typed.password;
        }
        setState(
          parsed.ok
            ? { step: "parsed", file, statement: parsed.statement, fingerprint }
            : { step: "failed", file, error: parsed.error },
        );
        break;
      }
      case "password":
        setState({
          step: "locked",
          file,
          passwordError:
            result.reason === "needed" ? null : saved !== undefined ? "savedWrong" : "wrong",
          isSheetOpen: true,
        });
        break;
      case "error":
        setState({ step: "failed", file, error: result.error });
        break;
      case "cancelled":
        break;
    }
  };

  const chooseFile = async () => {
    const file = await files.chooseFile();
    if (file) {
      await read(file);
    }
  };

  const unlock = (values: StatementPasswordValues) => {
    if (state.step === "locked") {
      void read(state.file, values);
    }
  };

  const setSheetOpen = (isSheetOpen: boolean) => {
    if (state.step === "locked") {
      setState({ ...state, isSheetOpen, passwordError: isSheetOpen ? state.passwordError : null });
    }
  };

  const takeRememberedPassword = () => {
    const password = rememberedPasswordRef.current;
    rememberedPasswordRef.current = null;
    return password;
  };

  const retry = () => {
    if (state.step === "failed") {
      void read(state.file);
    }
  };

  return {
    state,
    fileError: files.error,
    isChoosingFile: files.isBusy,
    canRetry: state.step === "failed" && RETRYABLE_ERRORS.includes(state.error),
    chooseFile: () => void chooseFile(),
    unlock,
    openPasswordSheet: () => setSheetOpen(true),
    closePasswordSheet: () => setSheetOpen(false),
    retry,
    takeRememberedPassword,
    extractorHost: extractor.host,
  };
}

export type StatementImportController = ReturnType<typeof useStatementImport>;
