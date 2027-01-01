import { AppState } from "react-native";
import { useEffect, useEffectEvent } from "react";
import {
  clearSharedPayloads,
  getResolvedSharedPayloadsAsync,
  getSharedPayloads,
  type ResolvedSharePayload,
} from "expo-sharing";

export type SharedKind = "file" | "pictureOrText";

let isReading = false;

function waitingKind(): SharedKind | null {
  const [shared] = getSharedPayloads();
  if (isReading || !shared) return null;
  return shared.shareType === "file" ? "file" : "pictureOrText";
}

export async function readSharedContent<Result>(
  read: (shared: ResolvedSharePayload[]) => Promise<Result>,
): Promise<Result> {
  isReading = true;
  try {
    return await read(await getResolvedSharedPayloadsAsync());
  } finally {
    clearSharedPayloads();
    isReading = false;
  }
}

export function useSharedContent(kind: SharedKind, isUnlocked: boolean, onShared: () => void) {
  const openShared = useEffectEvent(onShared);

  useEffect(() => {
    if (!isUnlocked) return;
    const check = () => {
      if (waitingKind() === kind) openShared();
    };
    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => subscription.remove();
  }, [kind, isUnlocked]);
}
