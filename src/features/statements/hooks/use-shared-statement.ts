import { useEffect } from "react";
import { router } from "expo-router";
import { randomUUID } from "expo-crypto";
import { useSharedContent } from "@/lib/shared-content";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import {
  hasSharedStatement,
  receiveSharedStatement,
} from "@/features/statements/services/shared-statement.service";

const openImport = () =>
  router.navigate({ pathname: "/statements/import", params: { sharedId: randomUUID() } });

export function useOpenSharedStatement() {
  const isUnlocked = useUnlockedUserId() !== null;

  useEffect(() => {
    if (isUnlocked && hasSharedStatement()) openImport();
  }, [isUnlocked]);

  useSharedContent("file", isUnlocked, () => {
    receiveSharedStatement();
    openImport();
  });
}
