import { Pressable } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { router, type Href } from "expo-router";
import { ChevronLeft } from "lucide-react-native";

export type BackButtonProps = {
  fallback?: Href;
};

export function BackButton({ fallback = "/login" }: BackButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityLabel="Go back"
      accessibilityRole="button"
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace(fallback);
        }
      }}
      className="size-touch items-center justify-center rounded-md border border-border bg-card active:opacity-70"
    >
      <ChevronLeft color={colors.foreground} size={22} strokeWidth={2} />
    </Pressable>
  );
}
