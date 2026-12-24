import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { Group } from "@/features/split/groups/groups.schemas";
import { GROUP_ART } from "@/features/split/groups/groups.constants";
import { formatTripRange } from "@/features/split/groups/utils/trip-date";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { BalanceCard } from "@/features/split/balances/components/balance-card";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { compactGroupBalance } from "@/features/split/balances/utils/compact-balance";

export type GroupBalanceCardProps = { group: Group; count?: number; onMembers: () => void };

export function GroupBalanceCard({ group, count, onMembers }: GroupBalanceCardProps) {
  const { colors } = useTheme();
  const { data, isPending } = useBalances();
  const rows = data?.groups.get(group.id);
  const params = { groupId: group.id };
  return (
    <BalanceCard
      art={GROUP_ART[group.type]}
      isPending={isPending}
      balance={rows && compactGroupBalance(rows)}
      onSettle={() => router.navigate({ pathname: "/split/settlements/choose", params })}
      onView={() => router.navigate({ pathname: "/split/groups/balances/[groupId]", params })}
      detail={
        <View className="min-h-10 flex-row flex-wrap items-center gap-x-space-2xs">
          <Pressable
            accessibilityRole="button"
            className="min-h-10 flex-row items-center active:opacity-70"
            hitSlop={4}
            onPress={onMembers}
          >
            <Text className="type-description text-muted-foreground">
              {count === undefined ? INVITE_MESSAGES.members : messages.memberCount(count)}
            </Text>
            <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.xs} />
          </Pressable>
          <Text className="type-description text-muted-foreground">
            · {formatTripRange(group.start, group.end) || messages.types[group.type]}
          </Text>
        </View>
      }
    />
  );
}
