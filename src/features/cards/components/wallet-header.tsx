import { Text, View } from "react-native";
import { Plus } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";

type WalletHeaderProps = {
  greeting: string;
  firstName: string;
  onAddPress?: () => void;
};

export function WalletHeader({ greeting, firstName, onAddPress }: WalletHeaderProps) {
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
      {onAddPress ? (
        <IconButton icon={Plus} label="Add a card" variant="primary" onPress={onAddPress} />
      ) : null}
    </View>
  );
}
