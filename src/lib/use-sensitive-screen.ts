import { usePreventScreenCapture } from "expo-screen-capture";
import { useId } from "react";

/** Stacked screens need independent keys so leaving one cannot release another's protection. */
export function useSensitiveScreen() {
  const key = useId();
  usePreventScreenCapture(key);
}
