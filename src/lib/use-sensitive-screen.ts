import { useId } from "react";
import { usePreventScreenCapture } from "expo-screen-capture";

const useCaptureProtection = __DEV__ ? () => undefined : usePreventScreenCapture;

export function useSensitiveScreen() {
  const key = useId();
  useCaptureProtection(key);
}
