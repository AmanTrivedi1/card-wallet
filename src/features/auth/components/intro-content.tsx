import { router } from "expo-router";
import { Text, View } from "react-native";
import { LaunchVideo } from "./launch-video";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { ScreenArea } from "@/components/ui/screen-area";
import { CreditCard, ShieldCheck } from "lucide-react-native";
import { INTRO_MESSAGES } from "@/features/auth/auth.messages";

export function IntroContent() {
  const { colors } = useTheme();
  return (
    <ScreenArea>
      <LaunchVideo>
        <View className="flex-1 items-center justify-center px-space-2xl">
          <View className="absolute size-80 rounded-full border border-border" />
          <View className="absolute size-54 rounded-full border border-border" />

          <View className="size-24 items-center justify-center rounded-3xl border border-border-strong bg-card shadow-card">
            <CreditCard
              color={colors.accent}
              size={ICON_SIZE.status}
              strokeWidth={ICON_STROKE.line}
            />
          </View>
          <Text accessibilityRole="header" className="mt-space-2xl type-hero text-foreground">
            {INTRO_MESSAGES.appName}
            <Text className="text-accent">.</Text>
          </Text>
          <Text className="mt-space-md text-center type-description text-muted-foreground">
            {INTRO_MESSAGES.taglineFirst}
            {"\n"}
            {INTRO_MESSAGES.taglineSecond}
          </Text>
        </View>
      </LaunchVideo>

      <View className="gap-space-md px-space-2xl py-space-md">
        <Button title={INTRO_MESSAGES.getStarted} onPress={() => router.navigate("/welcome")} />
        <View className="flex-row items-center justify-center gap-space-xs">
          <ShieldCheck color={colors.success} size={ICON_SIZE.xs} />
          <Text className="type-caption text-muted-foreground">{INTRO_MESSAGES.securityNote}</Text>
        </View>
      </View>
    </ScreenArea>
  );
}
