import { ICON_SIZE } from "@/theme/icons";
import { Plus } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";

type WalletHeaderProps = {
  greeting: string;
  firstName: string;
  initials: string;
  onAddPress?: () => void;
  onAvatarPress: () => void;
};

export function WalletHeader({
  greeting,
  firstName,
  initials,
  onAddPress,
  onAvatarPress,
}: WalletHeaderProps) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center justify-between">
      <View className="min-w-0 flex-1">
        <Text className="type-body text-muted-foreground">{greeting},</Text>
        <Text
          accessibilityRole="header"
          className="type-title-lg text-foreground"
          numberOfLines={1}
        >
          {firstName}
        </Text>
      </View>
      <View className="flex-row items-center gap-space-sm">
        {onAddPress ? (
          <Pressable
            accessibilityLabel="Add a card"
            accessibilityRole="button"
            onPress={onAddPress}
            className="size-14 items-center justify-center rounded-full bg-primary active:opacity-70"
          >
            <Plus color={colors.primaryForeground} size={ICON_SIZE.xxl} />
          </Pressable>
        ) : null}
        <Pressable
          accessibilityLabel="Account"
          accessibilityRole="button"
          onPress={onAvatarPress}
          className="size-14 items-center justify-center rounded-full border border-accent/40 bg-card active:opacity-70"
        >
          <Text className="type-item text-accent">{initials}</Text>
        </Pressable>
      </View>
    </View>
  );
}
