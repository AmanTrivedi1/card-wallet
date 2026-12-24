import { Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "@/components/ui/icon-button";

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
      <View className="flex-row items-center gap-space-xs">
        {onAddPress ? (
          <IconButton icon={Plus} label="Add a card" variant="primary" onPress={onAddPress} />
        ) : null}
        <Pressable
          accessibilityLabel="Account"
          accessibilityRole="button"
          onPress={onAvatarPress}
          className="size-touch items-center justify-center rounded-full border border-accent/40 bg-card active:opacity-70"
        >
          <Text className="type-item text-accent">{initials}</Text>
        </Pressable>
      </View>
    </View>
  );
}
