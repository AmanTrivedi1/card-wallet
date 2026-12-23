import { cn } from "@/utils/cn";
import type { Href } from "expo-router";
import { Text, View } from "react-native";
import { AccentText } from "./accent-text";
import { BackButton } from "./back-button";
import type { ReactElement, ReactNode } from "react";

export type ScreenHeaderProps = {
  title: string;
  accent?: string;
  /** Adds Back and the smaller title. Opens this route when there is no screen to go back to. */
  back?: Href;
  context?: string | ReactElement;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
};

export function ScreenHeader({
  title,
  accent,
  back,
  context,
  subtitle,
  action,
  className,
}: ScreenHeaderProps) {
  return (
    <View className={cn("gap-space-xs", className)}>
      <View className="flex-row items-center gap-space-sm">
        {back ? <BackButton fallback={back} /> : null}
        <View className="flex-1 gap-space-2xs">
          {typeof context === "string" ? (
            <Text className="type-caption text-muted-foreground">{context}</Text>
          ) : (
            context
          )}
          <Text
            accessibilityRole="header"
            className={cn("text-foreground", back ? "type-title" : "type-title-lg")}
          >
            {title}
            {accent ? <AccentText>{accent}</AccentText> : null}
          </Text>
        </View>
        {action}
      </View>
      {subtitle ? <Text className="type-description text-muted-foreground">{subtitle}</Text> : null}
    </View>
  );
}
