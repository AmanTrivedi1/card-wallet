import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { PropsWithChildren, ReactNode } from "react";

export type CompactRowProps = PropsWithChildren<{
  badge: ReactNode;
  title: string;
  detail?: string;
  hasDivider: boolean;
  onPress?: () => void;
}>;

export function CompactRow({
  badge,
  title,
  detail,
  hasDivider,
  onPress,
  children,
}: CompactRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole={onPress && "button"}
      disabled={!onPress}
      className={cn(
        "min-h-row flex-row items-center gap-space-xs py-space-xs active:opacity-70",
        hasDivider && "border-t border-border",
      )}
      onPress={onPress}
    >
      <View className="size-9 items-center justify-center rounded-full bg-secondary">{badge}</View>
      <View className="flex-1">
        <Text numberOfLines={2} className="type-row-title text-foreground">
          {title}
        </Text>
        {detail ? (
          <Text numberOfLines={1} className="type-description text-muted-foreground">
            {detail}
          </Text>
        ) : null}
      </View>
      <View className="max-w-[42%] items-end">{children}</View>
      {onPress ? <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} /> : null}
    </Pressable>
  );
}
