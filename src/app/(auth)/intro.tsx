import { router } from "expo-router";
import { CreditCard, ShieldCheck } from "lucide-react-native";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { INTRO_MESSAGES } from "@/features/auth/auth.messages";
import { COLORS } from "@/lib/theme";

export default function IntroScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background px-7" edges={["top", "bottom"]}>
      <View className="flex-1 items-center justify-center">
        {/* Decorative rings behind the logo. */}
        <View className="absolute size-80 rounded-full border border-border" />
        <View className="absolute size-54 rounded-full border border-border" />

        <View className="size-24 items-center justify-center rounded-3xl border border-border-strong bg-card shadow-card">
          <CreditCard color={COLORS.accent} size={34} strokeWidth={1.8} />
        </View>
        <Text className="mt-7 font-display text-display-lg tracking-hero text-foreground">
          {INTRO_MESSAGES.appName}
          <Text className="text-accent">.</Text>
        </Text>
        <Text className="mt-4 text-center font-body text-sm text-muted-foreground">
          {INTRO_MESSAGES.taglineFirst}
          {"\n"}
          {INTRO_MESSAGES.taglineSecond}
        </Text>
      </View>

      <View className="gap-4 pb-4">
        <Button title={INTRO_MESSAGES.getStarted} onPress={() => router.push("/welcome")} />
        <View className="flex-row items-center justify-center gap-2">
          <ShieldCheck color={COLORS.success} size={14} strokeWidth={2} />
          <Text className="font-body text-caption text-muted-foreground">
            {INTRO_MESSAGES.securityNote}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
