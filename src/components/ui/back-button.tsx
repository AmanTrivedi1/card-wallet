import { router, type Href } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable } from "react-native";
import { useTheme } from "@/theme/use-theme";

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
      className="size-12 items-center justify-center rounded-md border border-border bg-card active:opacity-70"
    >
      <ChevronLeft color={colors.foreground} size={22} strokeWidth={2} />
    </Pressable>
  );
}
