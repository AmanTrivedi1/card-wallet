import { router } from "expo-router";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { formatPaise } from "@/features/statements/utils/money";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { SharedSpend } from "@/features/analytics/utils/shared-spending";
import { CATEGORY_ICONS } from "@/features/statements/components/transaction-icons";

export type SharedSpendRowProps = { item: SharedSpend };

export function SharedSpendRow({ item }: SharedSpendRowProps) {
  const { colors } = useTheme();
  const { shared, source } = item;
  const Icon = CATEGORY_ICONS[item.category];
  return (
    <Card
      onPress={() => router.navigate({ pathname: "/split/purchases/[source]", params: { source } })}
      className="flex-row items-center gap-space-md"
    >
      <View className="size-11 items-center justify-center rounded-lg border border-border bg-background">
        <Icon color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.line} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="type-item text-foreground">
          {shared.title}
        </Text>
        <Text className="mt-space-3xs type-caption text-muted-foreground">
          {[ANALYTICS_MESSAGES.charged(formatPaise(item.amountPaise)), shared.group_name]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <Text className="type-item text-foreground">{formatPaise(shared.share_minor)}</Text>
    </Card>
  );
}
