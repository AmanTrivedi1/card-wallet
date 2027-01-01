import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { CardSurface } from "@/theme/card-surface";
import { IntroContent } from "@/features/auth/components/intro-content";

export default function IntroScreen() {
  const isFocused = useIsFocused();
  return (
    <CardSurface>
      {isFocused ? <StatusBar style="light" /> : null}
      <IntroContent />
    </CardSurface>
  );
}
