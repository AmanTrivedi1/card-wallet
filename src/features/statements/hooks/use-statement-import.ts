import { useEffect, useRef, useState } from "react";
import type { PdfPage } from "@/features/statements/pdf/pdf.types";
import { usePdfExtractor } from "@/features/statements/pdf/use-pdf-extractor";
import type { StatementPasswordValues } from "@/features/statements/statements.schemas";
import type { StatementFile, StatementReadError } from "@/features/statements/statements.types";
import { readStatementBase64 } from "@/features/statements/utils/statement-file";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { useStatementFile } from "./use-statement-file";

export type StatementImportState =
  | { step: "idle" }
  | { step: "reading"; file: StatementFile; page: number; pageCount: number }
  | { step: "locked"; file: StatementFile; isWrongPassword: boolean; isSheetOpen: boolean }
  | { step: "extracted"; file: StatementFile; pages: PdfPage[]; shouldRememberPassword: boolean }
  | { step: "failed"; file: StatementFile; error: StatementReadError };

const RETRYABLE_ERRORS: readonly StatementReadError[] = [
  "unreadable",
  "timeout",
  "unavailable",
  "failed",
];

/**
 * Statement import screen: pick a PDF, unlock it and read its text on the device.
 * Passwords are passed straight to the PDF engine and never kept in state.
 * Leaving the screen, locking the vault or signing out unmounts it, which
 * cancels the read and drops every extracted page.
 */
export function useStatementImport() {
  useSensitiveScreen();
  const files = useStatementFile();
  const extractor = usePdfExtractor();
  const [state, setState] = useState<StatementImportState>({ step: "idle" });
  const requestRef = useRef(0);

  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    [],
  );

  const read = async (file: StatementFile, password?: string, shouldRemember = false) => {
    const request = ++requestRef.current;
    const isCurrent = () => request === requestRef.current;
    setState({ step: "reading", file, page: 0, pageCount: 0 });

    let data: string;
    try {
      data = await readStatementBase64(file);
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
      case "done":
        setState({
          step: "extracted",
          file,
          pages: result.pages,
          shouldRememberPassword: shouldRemember,
        });
        break;
      case "password":
        setState({
          step: "locked",
          file,
          isWrongPassword: result.reason === "wrong",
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

  const unlock = ({ password, shouldRemember }: StatementPasswordValues) => {
    if (state.step === "locked") {
      void read(state.file, password, shouldRemember);
    }
  };

  const setSheetOpen = (isSheetOpen: boolean) => {
    if (state.step === "locked") {
      setState({ ...state, isSheetOpen, isWrongPassword: isSheetOpen && state.isWrongPassword });
    }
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
    extractorHost: extractor.host,
  };
}
