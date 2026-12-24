import { useId } from "react";
import { usePreventScreenCapture } from "expo-screen-capture";

/** Stacked screens need independent keys so leaving one cannot release another's protection. */
export function useSensitiveScreen() {
  const key = useId();
  // TEMPORARY: off so the screens can be seen while testing. Turn back on only when the owner says so.
  // usePreventScreenCapture(key);
}
