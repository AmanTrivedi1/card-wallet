import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ReleaseSheet } from "./release-sheet";
import { Pressable, Text, View } from "react-native";
import { ChevronRight, Download } from "lucide-react-native";
import { useAppUpdate } from "@/features/releases/hooks/use-app-update";
import { RELEASE_MESSAGES } from "@/features/releases/releases.messages";

export function UpdateBanner() {
  const release = useAppUpdate();
  const [isOpen, setIsOpen] = useState(false);
  const { colors } = useTheme();
  if (!release) return null;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setIsOpen(true)}
        className="mt-space-md flex-row items-center gap-space-md rounded-xl border border-accent/20 bg-accent/10 p-space-md active:opacity-70"
      >
        <Download size={ICON_SIZE.xxl} color={colors.accent} />
        <View className="min-w-0 flex-1 gap-space-2xs">
          <Text className="type-item text-foreground">
            {RELEASE_MESSAGES.ready(release.versionLabel)}
          </Text>
          <Text className="type-caption text-muted-foreground">{RELEASE_MESSAGES.seeChanges}</Text>
        </View>
        <ChevronRight size={ICON_SIZE.lg} color={colors.mutedForeground} />
      </Pressable>
      <ReleaseSheet release={release} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
