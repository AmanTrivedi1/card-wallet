import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import type { CompactBalance } from "@/features/split/balances/utils/compact-balance";

export type CompactBalanceTextProps = {
  balance: CompactBalance;
};

export function CompactBalanceText({ balance }: CompactBalanceTextProps) {
  const { state, isDebt, status, amount, more } = balance;
  return (
    <View className="items-end">
      <Text
        className={cn(
          "type-small text-muted-foreground",
          state === "settled" && "type-strong text-success",
        )}
      >
        {status}
      </Text>
      <View className="items-end">
        {amount && (
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            className={cn("type-row-title", isDebt ? "text-destructive" : "text-success")}
          >
            {amount}
          </Text>
        )}
        {more && <Text className="type-small text-muted-foreground">{more}</Text>}
      </View>
    </View>
  );
}
