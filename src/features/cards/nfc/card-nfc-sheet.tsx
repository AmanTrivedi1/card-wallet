import { useTheme } from "@/theme/use-theme";
import type { CardNfc } from "./use-card-nfc";
import { Button } from "@/components/ui/button";
import { Pressable, Text, View } from "react-native";
import { SmartphoneNfc, X } from "lucide-react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { NFC_MESSAGES } from "@/features/cards/cards.messages";

export function CardNfcSheet({ nfc }: { nfc: CardNfc }) {
  const { colors } = useTheme();
  const { state, close, scan, openSettings } = nfc;

  if (state === "closed") {
    return null;
  }

  const { title, message } = NFC_MESSAGES[state];

  return (
    <BottomSheet isOpen onClose={close}>
      <View className="items-center">
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          onPress={close}
          className="absolute top-0 right-0 size-touch items-center justify-center"
        >
          <X size={24} color={colors.foreground} />
        </Pressable>
        <View className="size-40 items-center justify-center">
          {state === "scanning" && (
            <View className="absolute size-40 animate-pulse rounded-full border border-accent/20" />
          )}
          <View className="size-28 items-center justify-center rounded-full border border-accent/20 bg-accent/5">
            <SmartphoneNfc size={50} strokeWidth={1.4} color={colors.success} />
          </View>
        </View>
        <Text
          accessibilityLiveRegion="polite"
          className="mt-space-lg text-center font-display text-display-sm tracking-display text-foreground"
        >
          {title}
        </Text>
        <Text className="mt-space-sm text-center font-body text-md text-muted-foreground">
          {message}
        </Text>
      </View>
      <View className="mt-space-2xl gap-space-sm">
        {state === "disabled" && <Button title={NFC_MESSAGES.settings} onPress={openSettings} />}
        {state === "failed" && <Button title={NFC_MESSAGES.retry} onPress={scan} />}
        <Button variant="secondary" title={NFC_MESSAGES.manual} onPress={close} />
      </View>
    </BottomSheet>
  );
}
