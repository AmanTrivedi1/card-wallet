import { cn } from "@/utils/cn";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { CardSurface } from "@/theme/card-surface";
import { AccentText } from "@/components/ui/accent-text";
import { FormScreen } from "@/components/ui/form-screen";

const SHOWCASE_CARD_CLASSES = "absolute h-42 w-4/5 rounded-xl border shadow-card";

export default function WelcomeScreen() {
  return (
    <FormScreen contentClassName="px-space-2xl pt-space-4xl">
      <CardSurface>
        <View className="mt-space-xs h-79">
          <View
            className={cn(
              SHOWCASE_CARD_CLASSES,
              "top-10 left-[10%] -rotate-[14deg] border-accent/25 bg-card-gold",
            )}
          />
          <View
            className={cn(
              SHOWCASE_CARD_CLASSES,
              "top-21.5 left-[16%] -rotate-[4deg] border-success/20 bg-card-jade",
            )}
          />
          <View
            className={cn(
              SHOWCASE_CARD_CLASSES,
              "top-34 left-[19%] rotate-6 justify-between border-border-strong bg-card-graphite p-space-lg",
            )}
          >
            <View className="flex-row items-center justify-between">
              <View className="h-6.5 w-9 rounded-sm bg-accent" />
              <Text className="font-body text-2xs tracking-card text-muted-foreground">
                PLATINUM
              </Text>
            </View>
            <Text className="font-body-medium text-base tracking-card-number text-foreground">
              •••• •••• •••• 4821
            </Text>
          </View>
        </View>
      </CardSurface>
      <View className="flex-1 justify-end gap-space-md">
        <Text className="font-display text-display-lg tracking-hero text-foreground">
          all your cards.{"\n"}
          <AccentText>one quiet vault.</AccentText>
        </Text>
        <Text className="mb-space-lg font-body text-md text-muted-foreground">
          Store every credit card securely, see bill dates at a glance and get nudged before a due
          date slips.
        </Text>
        <Button title="Create account" onPress={() => router.navigate("/signup")} />
        <Button
          title="I already have an account"
          variant="secondary"
          onPress={() => router.navigate("/login")}
        />
      </View>
    </FormScreen>
  );
}
