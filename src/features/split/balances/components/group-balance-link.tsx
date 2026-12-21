import { router } from "expo-router";
import { ChevronRight, CircleCheck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { useTheme } from "@/theme/use-theme";

export type GroupBalanceLinkProps = { groupId: string };
export function GroupBalanceLink({ groupId }: GroupBalanceLinkProps) {
  const { colors } = useTheme();
  const query = useBalances();
  const rows = query.data?.groups.get(groupId);
  return (
    <View className="min-h-12 flex-row items-center justify-between gap-2 border-b border-border bg-card px-4">
      <ScreenCaptureGuard />
      <View className="flex-1">
        {rows?.map((row) => (
          <View key={row.ledger.currency} className="flex-row items-center gap-2">
            {row.ledger.available &&
              row.ledger.expense_count > 0 &&
              row.amount === 0 &&
              !row.hasOpenDebts && <CircleCheck color={colors.success} size={20} />}
            <Text
              className={
                row.amount < 0
                  ? "shrink font-body-semibold text-destructive"
                  : "shrink font-body-semibold text-success"
              }
            >
              {balanceLabel(row)}
            </Text>
          </View>
        ))}
        {!rows && (
          <Text className="font-body text-sm text-muted-foreground">
            {query.isPending ? messages.loading : messages.unavailable}
          </Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        className="min-h-12 flex-row items-center gap-1 active:opacity-70"
        onPress={() =>
          router.navigate({ pathname: "/split/groups/balances/[groupId]", params: { groupId } })
        }
      >
        <Text className="font-body-semibold text-sm text-accent">{messages.view}</Text>
        <ChevronRight color={colors.accent} size={16} />
      </Pressable>
    </View>
  );
}
