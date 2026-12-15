import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

export function ScreenCaptureGuard() {
  useSensitiveScreen();
  return null;
}
