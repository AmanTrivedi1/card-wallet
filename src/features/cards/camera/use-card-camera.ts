import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AppState, BackHandler, Keyboard, Linking, PermissionsAndroid } from "react-native";
import type { ScannedCard } from "@/features/cards/cards.types";
import type { ScanMode } from "./camera.types";
import { CardCameraView, type CameraHandle } from "./card-camera-view";
import { parseCardText } from "./parse-card-text";

type CameraState =
  "closed" | "permission" | "blocked" | "starting" | "ready" | "reading" | "failed" | "unavailable";
const CAMERA_PERMISSION = PermissionsAndroid.PERMISSIONS.CAMERA;
const CAMERA_TIMEOUT_MS = 15000;

export function useCardCamera(onRead: (card: ScannedCard) => void) {
  const focused = useIsFocused();
  const [state, setState] = useState<CameraState>("closed");
  const [scanMode, setScanMode] = useState<ScanMode>("horizontal");
  const [review, setReview] = useState(false);
  const active = useRef<{ requesting: boolean; reading: boolean } | null>(null);

  function finish(next: CameraState = "closed") {
    active.current = null;
    setState(next);
  }

  useEffect(() => {
    if (!focused) return;
    const background = AppState.addEventListener("change", (status) => {
      if (status !== "active" && !active.current?.requesting) finish();
    });
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!active.current) return false;
      finish();
      return true;
    });
    return () => {
      background.remove();
      back.remove();
      finish();
    };
  }, [focused]);

  useEffect(() => {
    if (state !== "starting" && state !== "reading") return;
    const timer = setTimeout(() => {
      if (active.current) finish("unavailable");
    }, CAMERA_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [state]);

  async function scan(request = false) {
    if (!CardCameraView || active.current) return;
    Keyboard.dismiss();
    const session = { requesting: request, reading: false };
    active.current = session;
    try {
      const granted = request
        ? (await PermissionsAndroid.request(CAMERA_PERMISSION)) ===
          PermissionsAndroid.RESULTS.GRANTED
        : await PermissionsAndroid.check(CAMERA_PERMISSION);
      if (active.current !== session) return;
      session.requesting = false;
      if (!granted) {
        finish(request ? "blocked" : "permission");
        return;
      }
      if (AppState.currentState !== "active") {
        finish();
        return;
      }
      setState("starting");
    } catch {
      if (active.current === session) finish("unavailable");
    }
  }

  function selectMode(next: ScanMode) {
    if (state !== "ready" || !active.current || active.current.reading || next === scanMode) return;
    setState("starting");
    setScanMode(next);
  }

  async function capture(camera: CameraHandle | null) {
    const session = active.current;
    if (!session || session.reading || !camera || state !== "ready") return;
    session.reading = true;
    setState("reading");
    try {
      // Older APKs only expose the text-only reader.
      const lines = await (camera.readWithLayout?.() ?? camera.read());
      if (active.current !== session) return;
      const card = parseCardText(lines, scanMode);
      if (!card) {
        finish("failed");
        return;
      }
      finish();
      onRead(card);
      setReview(true);
    } catch {
      if (active.current === session) finish("unavailable");
    }
  }

  async function proceed() {
    if (state === "blocked") {
      finish();
      try {
        await Linking.openSettings();
      } catch {
        finish("unavailable");
      }
      return;
    }
    await scan(state === "permission");
  }

  return {
    supported: Boolean(CardCameraView),
    state,
    scanMode,
    selectMode,
    review,
    capture,
    proceed,
    scan: () => {
      setScanMode("horizontal");
      return scan();
    },
    close: () => finish(),
    unavailable: () => {
      if (active.current) finish("unavailable");
    },
    ready: () => setState((current) => (current === "starting" ? "ready" : current)),
  };
}

export type CardCamera = ReturnType<typeof useCardCamera>;
