import { router } from "expo-router";
import { Text } from "react-native";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { CompactRow } from "@/features/split/shared/compact-row";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type GroupRowProps = { group: Group; balances?: Breakdown[]; hasDivider: boolean };

export function GroupRow({ group, balances, hasDivider }: GroupRowProps) {
  const { colors } = useTheme();
  const Icon = GROUP_ICONS[group.type];
  return (
    <CompactRow
      badge={<Icon color={colors.accent} size={18} />}
      title={group.name}
      detail={messages.types[group.type] + " · " + (balances?.[0]?.ledger.currency ?? "INR")}
      hasDivider={hasDivider}
      onPress={() =>
        router.navigate({ pathname: "/split/groups/[groupId]", params: { groupId: group.id } })
      }
    >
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
    </CompactRow>
  );
}
