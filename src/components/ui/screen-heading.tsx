import { Text, View } from "react-native";
import { AccentText } from "./accent-text";

export type ScreenHeadingProps = {
  start: string;
  accent: string;
  subtitle: string;
  className?: string;
};

export function ScreenHeading({ start, accent, subtitle, className }: ScreenHeadingProps) {
  return (
    <View className={className}>
      <Text className="font-display text-display-md tracking-display text-foreground">
        {start}
        <AccentText>{accent}</AccentText>
      </Text>
      <Text className="mt-space-xs font-body text-sm text-muted-foreground">{subtitle}</Text>
    </View>
  );
}
