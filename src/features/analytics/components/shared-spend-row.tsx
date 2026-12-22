import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { SharedSpend } from "@/features/analytics/utils/shared-spending";
import { CATEGORY_ICONS } from "@/features/statements/components/transaction-icons";
import { formatPaise } from "@/features/statements/utils/money";
import { useTheme } from "@/theme/use-theme";

export type SharedSpendRowProps = { item: SharedSpend };

export function SharedSpendRow({ item }: SharedSpendRowProps) {
  const { colors } = useTheme();
  const { shared, source } = item;
  const Icon = CATEGORY_ICONS[item.category];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.navigate({ pathname: "/split/purchases/[source]", params: { source } })}
      className="flex-row items-center gap-4 rounded-xl border border-border bg-card p-4 active:opacity-70"
    >
      <View className="size-11 items-center justify-center rounded-lg border border-border bg-background">
        <Icon color={colors.accent} size={20} strokeWidth={1.8} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-base text-foreground">
          {shared.title}
        </Text>
        <Text className="mt-0.5 font-body text-caption text-muted-foreground">
          {[ANALYTICS_MESSAGES.charged(formatPaise(item.amountPaise)), shared.group_name]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <Text className="font-body-semibold text-base text-foreground">
        {formatPaise(shared.share_minor)}
      </Text>
    </Pressable>
  );
}
