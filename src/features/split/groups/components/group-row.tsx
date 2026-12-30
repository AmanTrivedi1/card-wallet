import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { CompactRow } from "@/features/split/shared/compact-row";
import type { Group } from "@/features/split/groups/groups.schemas";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { compactGroupBalance } from "@/features/split/balances/utils/compact-balance";
import { CompactBalanceText } from "@/features/split/balances/components/compact-balance-text";

export type GroupRowProps = { group: Group; balances?: Breakdown[]; hasDivider: boolean };

export function GroupRow({ group, balances, hasDivider }: GroupRowProps) {
  const { colors } = useTheme();
  const balance = balances && compactGroupBalance(balances);
  const Icon = GROUP_ICONS[group.type];
  return (
    <CompactRow
      badge={<Icon color={colors.accent} size={ICON_SIZE.md} />}
      title={group.name}
      detail={messages.types[group.type]}
      hasDivider={hasDivider}
      onPress={() =>
        router.navigate({
          pathname: "/split/groups/[groupId]",
          params: { groupId: group.id, deletedName: group.isDeleted ? group.name : undefined },
        })
      }
    >
      {balance && <CompactBalanceText balance={balance} />}
    </CompactRow>
  );
}
