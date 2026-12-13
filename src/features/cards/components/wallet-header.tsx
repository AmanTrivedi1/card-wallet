import { Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { COLORS } from "@/lib/theme";

type WalletHeaderProps = {
  greeting: string;
  firstName: string;
  initials: string;
  onAddPress?: () => void;
  onAvatarPress: () => void;
};

/** "Good evening, Aman" with the add button and the account avatar (designs 06/07). */
export function WalletHeader({
  greeting,
  firstName,
  initials,
  onAddPress,
  onAvatarPress,
}: WalletHeaderProps) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="min-w-0 flex-1">
        <Text className="font-body text-md text-muted-foreground">{greeting},</Text>
        <Text
          className="font-display text-display-md tracking-display text-foreground"
          numberOfLines={1}
        >
          {firstName}
        </Text>
      </View>
      <View className="flex-row items-center gap-3">
        {onAddPress ? (
          <Pressable
            accessibilityLabel="Add a card"
            accessibilityRole="button"
            onPress={onAddPress}
            className="size-14 items-center justify-center rounded-full bg-primary active:opacity-70"
          >
            <Plus color={COLORS.background} size={24} strokeWidth={2} />
          </Pressable>
        ) : null}
        <Pressable
          accessibilityLabel="Account"
          accessibilityRole="button"
          onPress={onAvatarPress}
          className="size-14 items-center justify-center rounded-full border border-accent/40 bg-card active:opacity-70"
        >
          <Text className="font-body-semibold text-base text-accent">{initials}</Text>
        </Pressable>
      </View>
    </View>
  );
}
