import { Text } from "react-native";
import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatPaise } from "@/features/statements/utils/money";
import { CompactRow } from "@/features/split/shared/compact-row";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { SharedSpend } from "@/features/analytics/utils/shared-spending";
import { CATEGORY_ICONS } from "@/features/statements/components/transaction-icons";

export type SharedSpendRowProps = { item: SharedSpend };

export function SharedSpendRow({ item }: SharedSpendRowProps) {
  const { colors } = useTheme();
  const { shared, source } = item;
  const Icon = CATEGORY_ICONS[item.category];
  return (
    <Card variant="list">
      <CompactRow
        badge={<Icon color={colors.accent} size={ICON_SIZE.md} />}
        title={shared.title}
        detail={[ANALYTICS_MESSAGES.charged(formatPaise(item.amountPaise)), shared.group_name]
          .filter(Boolean)
          .join(" · ")}
        hasDivider={false}
        onPress={() =>
          router.navigate({ pathname: "/split/purchases/[source]", params: { source } })
        }
      >
        <Text className="type-row-title text-foreground">{formatPaise(shared.share_minor)}</Text>
      </CompactRow>
    </Card>
  );
}
