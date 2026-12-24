import { cn } from "@/utils/cn";
import type { Href } from "expo-router";
import { Text, View } from "react-native";
import { BackButton } from "./back-button";
import { ScreenTitle } from "./screen-title";
import type { ReactElement, ReactNode } from "react";

export type ScreenHeaderProps = {
  title: string;
  accent?: string;
  isOneLine?: boolean;
  back?: Href;
  context?: string | ReactElement;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
};

export function ScreenHeader({
  title,
  accent,
  isOneLine,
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
          <ScreenTitle title={title} accent={accent} isLarge={!back} isOneLine={isOneLine} />
        </View>
        {action}
      </View>
      {subtitle ? <Text className="type-description text-muted-foreground">{subtitle}</Text> : null}
    </View>
  );
}
