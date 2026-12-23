import { router } from "expo-router";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { CreditCard, ShieldCheck } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { INTRO_MESSAGES } from "@/features/auth/auth.messages";

export default function IntroScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView className="flex-1 bg-background px-space-2xl" edges={["top", "bottom"]}>
      <View className="flex-1 items-center justify-center">
        <View className="absolute size-80 rounded-full border border-border" />
        <View className="absolute size-54 rounded-full border border-border" />

        <View className="size-24 items-center justify-center rounded-3xl border border-border-strong bg-card shadow-card">
          <CreditCard color={colors.accent} size={34} strokeWidth={1.8} />
        </View>
        <Text className="mt-space-2xl font-display text-display-lg tracking-hero text-foreground">
          {INTRO_MESSAGES.appName}
          <Text className="text-accent">.</Text>
        </Text>
        <Text className="mt-space-md text-center font-body text-sm text-muted-foreground">
          {INTRO_MESSAGES.taglineFirst}
          {"\n"}
          {INTRO_MESSAGES.taglineSecond}
        </Text>
      </View>

      <View className="gap-space-md pb-space-md">
        <Button title={INTRO_MESSAGES.getStarted} onPress={() => router.navigate("/welcome")} />
        <View className="flex-row items-center justify-center gap-space-xs">
          <ShieldCheck color={colors.success} size={14} strokeWidth={2} />
          <Text className="font-body text-caption text-muted-foreground">
            {INTRO_MESSAGES.securityNote}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
