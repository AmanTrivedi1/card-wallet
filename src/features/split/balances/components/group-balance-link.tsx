import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";

export type GroupBalanceLinkProps = { groupId: string };
export function GroupBalanceLink({ groupId }: GroupBalanceLinkProps) {
  const query = useBalances();
  const rows = query.data?.groups.get(groupId);
  return (
    <View className="flex-row items-center justify-between gap-2">
      <ScreenCaptureGuard />
      <View className="flex-1">
        {rows?.map((row) => (
          <Text
            key={row.ledger.currency}
            className={
              row.amount < 0
                ? "font-body-semibold text-destructive"
                : "font-body-semibold text-accent"
            }
          >
            {balanceLabel(row)}
          </Text>
        ))}
        {!rows && (
          <Text className="font-body text-sm text-muted-foreground">
            {query.isPending ? messages.loading : messages.unavailable}
          </Text>
        )}
      </View>
      <Button
        variant="link"
        title={messages.view}
        onPress={() =>
          router.navigate({ pathname: "/split/groups/balances/[groupId]", params: { groupId } })
        }
      />
    </View>
  );
}
