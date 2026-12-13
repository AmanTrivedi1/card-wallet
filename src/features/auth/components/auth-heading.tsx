import { Text, View } from "react-native";

type AuthHeadingProps = {
  start: string;
  accent: string;
  subtitle: string;
  className?: string;
};

export function AuthHeading({ start, accent, subtitle, className }: AuthHeadingProps) {
  return (
    <View className={className}>
      <Text className="font-display text-display-md tracking-display text-foreground">
        {start}
        <Text className="font-display-italic text-accent">{accent}</Text>
      </Text>
      <Text className="mt-1.5 font-body text-sm text-muted-foreground">{subtitle}</Text>
    </View>
  );
}
