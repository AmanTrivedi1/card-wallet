import { cn } from "@/utils/cn";
import { ActivityIndicator, Text, View } from "react-native";

export type LoadingStateProps = { message?: string; className?: string };

export function LoadingState({ message, className }: LoadingStateProps) {
  return (
    <View accessibilityLiveRegion="polite" className={cn("items-center gap-space-sm", className)}>
      <ActivityIndicator
        accessibilityLabel={message ? undefined : "Loading"}
        className="text-accent"
      />
      {message ? <Text className="type-description text-muted-foreground">{message}</Text> : null}
    </View>
  );
}
