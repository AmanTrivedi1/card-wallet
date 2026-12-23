import { router } from "expo-router";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { Check, Download } from "lucide-react-native";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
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
    <Screen contentClassName="pt-space-xl">
      <BackButton fallback="/profile" />
      <Text className="mt-space-xl font-display text-display-md tracking-display text-foreground">
        {RELEASE_MESSAGES.titleStart}
        <AccentText>{RELEASE_MESSAGES.titleAccent}</AccentText>
      </Text>
      <View className="mt-space-lg gap-space-sm overflow-hidden rounded-2xl bg-primary p-space-xl">
        {RINGS.map((size) => (
          <View
            key={size}
            pointerEvents="none"
            className="absolute rounded-full border border-primary-foreground/20"
            style={{ width: size, height: size, top: -size / 2, right: -size / 2 }}
          />
        ))}
        <Text className="font-body-semibold text-caption tracking-widest text-primary-foreground uppercase">
          {RELEASE_MESSAGES.newVersion}
        </Text>
        <Text className="font-display text-display-md text-primary-foreground">
          {release.versionLabel}
        </Text>
      </View>
      {release.notes.map((note, index) => (
        <View key={index} className="mt-space-xl flex-row items-start gap-space-sm">
          <View className="size-8 items-center justify-center rounded-lg bg-accent/10">
            <Check color={colors.accent} size={18} />
          </View>
          <Text className="flex-1 pt-space-2xs font-body text-base text-foreground">{note}</Text>
        </View>
      ))}
      <ScreenActions className="gap-space-sm">
        <Text className="text-center font-body text-sm text-muted-foreground">
          {RELEASE_MESSAGES.installed(installed)}
        </Text>
        <Text className="text-center font-body text-caption text-muted-foreground">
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
