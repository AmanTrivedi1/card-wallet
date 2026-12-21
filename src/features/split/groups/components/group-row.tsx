import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type GroupRowProps = { group: Group; balances?: Breakdown[]; hasDivider: boolean };

export function GroupRow({ group, balances, hasDivider }: GroupRowProps) {
  const { colors } = useTheme();
  const Icon = GROUP_ICONS[group.type];
  return (
    <Pressable
      accessibilityRole="button"
      className={cn(
        "min-h-15 flex-row items-center gap-2 py-2 active:opacity-70",
        hasDivider && "border-t border-border",
      )}
      onPress={() =>
        router.navigate({ pathname: "/split/groups/[groupId]", params: { groupId: group.id } })
      }
    >
      <View className="size-9 items-center justify-center rounded-full bg-secondary">
        <Icon color={colors.accent} size={18} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={2} className="font-body-semibold text-md text-foreground">
          {group.name}
        </Text>
        <Text className="font-body text-sm text-muted-foreground">
          {messages.types[group.type]} · {balances?.[0]?.ledger.currency ?? "INR"}
        </Text>
      </View>
      <View className="max-w-[42%] items-end">
        {balances?.map((row) => (
          <Text
            key={row.ledger.currency}
            className={cn(
              "text-right font-body text-sm text-muted-foreground",
              row.ledger.available &&
                row.ledger.expense_count > 0 &&
                !row.hasOpenDebts &&
                "font-body-semibold text-success",
              row.amount > 0 && "font-body-semibold text-success",
              row.amount < 0 && "font-body-semibold text-destructive",
            )}
          >
            {balanceLabel(row)}
          </Text>
        ))}
      </View>
      <ChevronRight color={colors.mutedForeground} size={18} />
    </Pressable>
  );
}
