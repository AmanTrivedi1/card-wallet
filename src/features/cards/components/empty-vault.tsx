import { Plus } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { COLORS } from "@/lib/theme";

type EmptyVaultProps = {
  onAddPress: () => void;
};

/** Home with no cards yet (design 06): illustration, message and "Add a card". */
export function EmptyVault({ onAddPress }: EmptyVaultProps) {
  return (
    <View className="flex-1 items-center justify-center gap-7">
      <View className="h-56 w-full items-center justify-center">
        <View className="absolute h-40 w-4/5 -rotate-[8deg] rounded-xl border border-dashed border-border-strong" />
        <View className="h-40 w-3/4 items-center justify-center rounded-xl border border-border bg-card shadow-card">
          <View className="size-16 items-center justify-center rounded-full border border-accent/40">
            <Plus color={COLORS.accent} size={28} strokeWidth={1.8} />
          </View>
        </View>
      </View>

      <View className="items-center gap-3">
        <Text className="text-center font-display text-display-md tracking-display text-foreground">
          {CARD_HOME_MESSAGES.emptyTitleStart}
          <Text className="font-display-italic text-accent">
            {CARD_HOME_MESSAGES.emptyTitleAccent}
          </Text>
        </Text>
        <Text className="text-center font-body text-md text-muted-foreground">
          {CARD_HOME_MESSAGES.emptyBody}
        </Text>
      </View>

      <Button icon={Plus} title={CARD_HOME_MESSAGES.addCard} onPress={onAddPress} />
    </View>
  );
}
