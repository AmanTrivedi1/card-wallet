import { useStatementFile } from "./use-statement-file";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useSavedStatementPasswords } from "./use-saved-statement-password";
import { usePdfExtractor } from "@/features/statements/pdf/use-pdf-extractor";
import { parseStatement } from "@/features/statements/parsing/parse-statement";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import { readStatementBase64 } from "@/features/statements/utils/statement-file";
import type { StatementPasswordValues } from "@/features/statements/statements.schemas";
import { fingerprintStatement } from "@/features/statements/utils/statement-fingerprint";
import { readSavedPasswords } from "@/features/statements/services/statement-settings.service";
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

export function useStatementImport(
  cardId: string | null,
  emailId: string | null,
  sharedId: string | null,
) {
  useSensitiveScreen();
  const files = useStatementFile();
  const extractor = usePdfExtractor();
  const { getVaultKey } = useVault();
  const userId = useUnlockedUserId();
  const savedPasswords = useSavedStatementPasswords();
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

  const getSavedPasswords = async () => {
    const saved = savedPasswords.data ?? (await savedPasswords.refetch()).data ?? [];
    return {
      passwords: readSavedPasswords(getVaultKey(), saved, cardId),
      isCardSaved: saved.some((item) => item.cardId === cardId),
    };
  };

  const read = async (file: StatementFile, typed?: StatementPasswordValues) => {
    const request = ++requestRef.current;
    const isCurrent = () => request === requestRef.current;
    rememberedPasswordRef.current = null;
    setState({ step: "reading", file, page: 0, pageCount: 0 });

    let passwords: string[];
    let isCardSaved: boolean;
    let data: string;
    let fingerprint: string;
    try {
      ({ passwords, isCardSaved } = typed
        ? { passwords: [typed.password], isCardSaved: false }
        : await getSavedPasswords());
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

    const extract = (password?: string) =>
      extractor.extract({
        data,
        password,
        onProgress: (page, pageCount) => {
          if (isCurrent()) {
            setState({ step: "reading", file, page, pageCount });
          }
        },
      });
    let result = await extract(passwords[0]);
    for (const password of passwords.slice(1)) {
      if (result.status !== "password" || !isCurrent()) break;
      result = await extract(password);
    }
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
          passwordError: typed ? "wrong" : isCardSaved ? "savedWrong" : null,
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

  const openEmail = async () => {
    if (!userId || !emailId) return;
    const file = await files.openEmail(userId, emailId);
    if (file) {
      await read(file);
    }
  };

  const openShared = async () => {
    const file = await files.openShared();
    if (file) {
      await read(file);
    }
  };

  const openFirstFile = useEffectEvent(() => (sharedId ? openShared() : openEmail()));

  useEffect(() => {
    void Promise.resolve().then(() => openFirstFile());
  }, [sharedId]);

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
    } else {
      void openEmail();
    }
  };

  return {
    state,
    fileError: files.error,
    isChoosingFile: files.isBusy,
    isOpeningEmail: emailId !== null && state.step === "idle" && files.isBusy,
    canRetry:
      state.step === "failed"
        ? RETRYABLE_ERRORS.includes(state.error)
        : emailId !== null && state.step === "idle" && files.error !== undefined,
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
