import { useId } from "react";
import { usePreventScreenCapture } from "expo-screen-capture";

/** Stacked screens need independent keys so leaving one cannot release another's protection. */
export function useSensitiveScreen() {
  const key = useId();
  // TEMP usePreventScreenCapture(key);
}
