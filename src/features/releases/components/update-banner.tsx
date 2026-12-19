import { Link } from "expo-router";
import { ChevronRight, Download } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppUpdate } from "@/features/releases/hooks/use-app-update";
import { RELEASE_MESSAGES } from "@/features/releases/releases.messages";
import { useTheme } from "@/theme/use-theme";

export function UpdateBanner() {
  const { release } = useAppUpdate();
  const { colors } = useTheme();
  if (!release) return null;

  return (
    <Link href="/release" asChild>
      <Pressable
        accessibilityRole="link"
        className="mt-4 flex-row items-center gap-4 rounded-xl border border-accent/20 bg-accent/10 p-4 active:opacity-70"
      >
        <Download size={24} color={colors.accent} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-body-semibold text-base text-foreground">
            {RELEASE_MESSAGES.ready(release.versionLabel)}
          </Text>
          <Text className="font-body text-caption text-muted-foreground">
            {RELEASE_MESSAGES.seeChanges}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.mutedForeground} />
      </Pressable>
    </Link>
  );
}
