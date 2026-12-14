import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Keyboard } from "react-native";
import type { ScannedCard } from "@/features/cards/cards.emv";
import { getCardReader, type CardReader } from "@/features/cards/cards.nfc";

type ScanState = "closed" | "scanning" | "disabled" | "failed";

export function useCardNfc(onRead: (card: ScannedCard) => void) {
  const [reader, setReader] = useState<CardReader | null>(null);
  const [state, setState] = useState<ScanState>("closed");
  const active = useRef<AbortController | null>(null);
  const returning = useRef(false);

  useEffect(() => {
    let mounted = true;

    void getCardReader()
      .then((result) => {
        if (mounted) {
          setReader(result);
        }
      })
      .catch(() => {
        /* Manual entry remains available without native NFC support. */
      });

    return () => {
      mounted = false;
    };
  }, []);

  const finish = useCallback((next: ScanState = "closed") => {
    returning.current = false;
    active.current?.abort();
    active.current = null;
    setState(next);
  }, []);

  const scan = useCallback(async () => {
    if (!reader || active.current) {
      return;
    }

    Keyboard.dismiss();
    const session = new AbortController();
    active.current = session;
    setState("scanning");

    const timer = setTimeout(() => finish("failed"), 30000);
    session.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });

    try {
      const card = await reader.scan(session.signal);

      if (session.signal.aborted) {
        return;
      }

      finish(card ? "closed" : "disabled");

      if (card) {
        onRead(card);
      }
    } catch {
      if (!session.signal.aborted) {
        finish("failed");
      }
    }
  }, [reader, finish, onRead]);

  useFocusEffect(
    useCallback(() => {
      const subscription = AppState.addEventListener("change", (status) => {
        if (returning.current && status === "active") {
          returning.current = false;
          void scan();
        } else if (!returning.current && status !== "active") {
          finish();
        }
      });

      return () => {
        subscription.remove();
        finish();
      };
    }, [finish, scan]),
  );

  const openSettings = async () => {
    if (!reader) {
      return;
    }

    returning.current = true;

    try {
      await reader.openSettings();
    } catch {
      finish("failed");
    }
  };

  return { supported: !!reader, state, scan, openSettings, close: () => finish() };
}

export type CardNfc = ReturnType<typeof useCardNfc>;
