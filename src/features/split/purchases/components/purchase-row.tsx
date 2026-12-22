import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { formatAmount } from "@/features/split/expenses/utils/payments";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { CATEGORY_ICONS } from "@/features/statements/components/transaction-icons";
import { APP_CATEGORY_LABELS } from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";

export type PurchaseRowProps = { purchase: CardPurchase };

export function PurchaseRow({ purchase }: PurchaseRowProps) {
  const { colors } = useTheme();
  const { source, name, category, shared, amountPaise } = purchase;
  const Icon = CATEGORY_ICONS[category];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.navigate({ pathname: "/split/purchases/[source]", params: { source } })}
      className="min-h-16 flex-row items-center gap-3 border-b border-border py-2 active:opacity-70"
    >
      <View className="size-10 items-center justify-center rounded-lg bg-secondary">
        <Icon color={colors.accent} size={20} strokeWidth={1.8} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-md text-foreground">
          {name}
        </Text>
        <Text numberOfLines={1} className="font-body text-sm text-muted-foreground">
          {shared ? messages.alreadyShared(shared.group_name) : APP_CATEGORY_LABELS[category]}
        </Text>
      </View>
      {shared ? (
        <Text className="rounded-lg bg-accent/10 px-2.5 py-1 font-body-semibold text-xs text-accent">
          {messages.split}
        </Text>
      ) : (
        <Text className="font-body-semibold text-md text-foreground">
          {formatAmount(amountPaise)}
        </Text>
      )}
    </Pressable>
  );
}
