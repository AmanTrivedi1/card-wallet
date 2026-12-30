import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Check, Download } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { RELEASE_MESSAGES } from "@/features/releases/releases.messages";
import { useReleaseDownload, type AppUpdate } from "@/features/releases/hooks/use-app-update";

const RINGS = [96, 120, 144, 168, 192, 216, 240];

export type ReleaseSheetProps = {
  release: AppUpdate;
  isOpen: boolean;
  onClose: () => void;
};

export function ReleaseSheet({ release, isOpen, onClose }: ReleaseSheetProps) {
  const { colors } = useTheme();
  const { download, isOpening, hasFailed } = useReleaseDownload(release.downloadUrl);

  return (
    <BottomSheet isOpen={isOpen} isScrollable onClose={onClose}>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {RELEASE_MESSAGES.titleStart}
        <AccentText>{RELEASE_MESSAGES.titleAccent}</AccentText>
      </Text>
      <View className="mt-space-md gap-space-2xs overflow-hidden rounded-xl bg-primary p-space-lg">
        {RINGS.map((size) => (
          <View
            key={size}
            pointerEvents="none"
            className="absolute rounded-full border border-primary-foreground/20"
            style={{ width: size, height: size, top: -size / 2, right: -size / 2 }}
          />
        ))}
        <Text className="type-caption-strong tracking-widest text-primary-foreground uppercase">
          {RELEASE_MESSAGES.newVersion}
        </Text>
        <Text className="type-title text-primary-foreground">{release.versionLabel}</Text>
      </View>
      <ScrollView className="mt-space-md" contentContainerClassName="gap-space-md">
        {release.notes.map((note, index) => (
          <View key={index} className="flex-row items-start gap-space-sm">
            <View className="size-8 items-center justify-center rounded-lg bg-accent/10">
              <Check color={colors.accent} size={ICON_SIZE.md} />
            </View>
            <Text className="flex-1 pt-space-2xs type-body text-foreground">{note}</Text>
          </View>
        ))}
      </ScrollView>
      <View className="gap-space-sm pt-space-md">
        <Text className="text-center type-caption text-muted-foreground">
          {RELEASE_MESSAGES.installed(release.installedLabel)}
        </Text>
        <Text className="text-center type-caption text-muted-foreground">
          {RELEASE_MESSAGES.installHint}
        </Text>
        {hasFailed ? <Notice message={RELEASE_MESSAGES.failed} /> : null}
        <Button
          title={RELEASE_MESSAGES.download}
          icon={Download}
          onPress={download}
          loading={isOpening}
        />
        <Button title={RELEASE_MESSAGES.later} variant="link" onPress={onClose} />
      </View>
    </BottomSheet>
  );
}
