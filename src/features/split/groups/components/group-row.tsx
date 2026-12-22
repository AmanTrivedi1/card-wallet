import { router } from "expo-router";
import { CompactBalanceText } from "@/features/split/balances/components/compact-balance-text";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { compactGroupBalance } from "@/features/split/balances/utils/compact-balance";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { CompactRow } from "@/features/split/shared/compact-row";
import { useTheme } from "@/theme/use-theme";

export type GroupRowProps = { group: Group; balances?: Breakdown[]; hasDivider: boolean };

export function GroupRow({ group, balances, hasDivider }: GroupRowProps) {
  const { colors } = useTheme();
  const balance = balances && compactGroupBalance(balances);
  const Icon = GROUP_ICONS[group.type];
  return (
    <CompactRow
      badge={<Icon color={colors.accent} size={18} />}
      title={group.name}
      detail={messages.types[group.type]}
      hasDivider={hasDivider}
      onPress={() =>
        router.navigate({ pathname: "/split/groups/[groupId]", params: { groupId: group.id } })
      }
    >
      {balance && <CompactBalanceText balance={balance} />}
    </CompactRow>
  );
}
