import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { Check, Download } from "lucide-react-native";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StatusScreen } from "@/components/ui/status-screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { RELEASE_MESSAGES } from "@/features/releases/releases.messages";
import { useAppUpdate, useReleaseDownload } from "@/features/releases/hooks/use-app-update";

const RINGS = [96, 120, 144, 168, 192, 216, 240];

export function ReleaseDetails() {
  const { release, installed, isLoading, isError } = useAppUpdate();
  const { colors } = useTheme();
  const { download, isOpening, hasFailed } = useReleaseDownload(release?.downloadUrl);

  if (isLoading) return <StatusScreen loading message={RELEASE_MESSAGES.checking} />;
  if (!release || !installed) {
    return (
      <StatusScreen
        message={isError ? RELEASE_MESSAGES.unavailable : RELEASE_MESSAGES.current}
        action={{ href: "/profile", label: RELEASE_MESSAGES.back }}
      />
    );
  }

  return (
    <Screen>
      <ScreenHeader
        back="/profile"
        title={RELEASE_MESSAGES.titleStart}
        accent={RELEASE_MESSAGES.titleAccent}
      />
      <View className="mt-space-md gap-space-sm overflow-hidden rounded-xl bg-primary p-space-xl">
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
        <Text className="type-title-lg text-primary-foreground">{release.versionLabel}</Text>
      </View>
      {release.notes.map((note, index) => (
        <View key={index} className="mt-space-xl flex-row items-start gap-space-sm">
          <View className="size-8 items-center justify-center rounded-lg bg-accent/10">
            <Check color={colors.accent} size={ICON_SIZE.md} />
          </View>
          <Text className="flex-1 pt-space-2xs type-body text-foreground">{note}</Text>
        </View>
      ))}
      <ScreenActions className="gap-space-sm">
        <Text className="text-center type-description text-muted-foreground">
          {RELEASE_MESSAGES.installed(installed)}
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
        <Button
          title={RELEASE_MESSAGES.later}
          variant="link"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/profile"))}
        />
      </ScreenActions>
    </Screen>
  );
}
