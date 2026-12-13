import { Text, View } from "react-native";

export type ScreenHeadingProps = {
  start: string;
  accent: string;
  subtitle: string;
  className?: string;
};

/** Large display heading with an italic accent word and a subtitle. */
export function ScreenHeading({ start, accent, subtitle, className }: ScreenHeadingProps) {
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
