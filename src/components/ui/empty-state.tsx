import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { AccentText } from "./accent-text";
import { useTheme } from "@/theme/use-theme";
import type { PropsWithChildren } from "react";
import type { Illustration } from "./illustrations";

export type EmptyStateProps = PropsWithChildren<{
  illustration: Illustration;
  title: string;
  accent: string;
  description: string;
  className?: string;
}>;

/** The main empty state of a screen. Pass its actions as children. */
export function EmptyState({
  illustration,
  title,
  accent,
  description,
  className,
  children,
}: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View className={cn("items-center justify-center gap-space-xl py-space-xl", className)}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-illustration-height w-illustration-width"
      >
        <SvgXml xml={illustration(colors)} width="100%" height="100%" />
      </View>
      <View className="items-center gap-space-xs">
        <Text accessibilityRole="header" className="text-center type-empty-title text-foreground">
          {title}
          <AccentText>{accent}</AccentText>
        </Text>
        <Text className="text-center type-body text-muted-foreground">{description}</Text>
      </View>
      {children ? <View className="items-center gap-space-md">{children}</View> : null}
    </View>
  );
}
