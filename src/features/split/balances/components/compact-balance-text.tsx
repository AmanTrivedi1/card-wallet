import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import type { CompactBalance } from "@/features/split/balances/utils/compact-balance";

export type CompactBalanceTextProps = {
  balance: CompactBalance;
  isInline?: boolean;
};

export function CompactBalanceText({ balance, isInline }: CompactBalanceTextProps) {
  const { state, isDebt, status, amount, more } = balance;
  return (
    <View className={isInline ? "shrink items-start" : "items-end"}>
      <Text
        className={cn(
          "font-body text-xs text-muted-foreground",
          state === "settled" && "font-body-semibold text-sm text-success",
        )}
      >
        {status}
      </Text>
      <View className={isInline ? "flex-row flex-wrap items-center gap-x-space-xs" : "items-end"}>
        {amount && (
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            className={cn(
              "font-body-semibold text-md",
              isDebt ? "text-destructive" : "text-success",
            )}
          >
            {amount}
          </Text>
        )}
        {more && <Text className="font-body text-xs text-muted-foreground">{more}</Text>}
      </View>
    </View>
  );
}
