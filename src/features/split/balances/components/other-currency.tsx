import { cn } from "@/utils/cn";
import { Text } from "react-native";
import { formatMoney } from "@/features/split/shared/money";
import type { Total } from "@/features/split/balances/utils/balances";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type OtherCurrencyProps = { total: Total };

export function OtherCurrency({ total }: OtherCurrencyProps) {
  const { currency, available, receive, owe } = total;
  if (!available)
    return (
      <Text className="font-body text-sm text-muted-foreground">
        {currency} · {messages.unavailable}
      </Text>
    );
  const amount = formatMoney(Math.abs(receive - owe), currency);
  if (receive === owe)
    return <Text className="font-body-semibold text-muted-foreground">{amount}</Text>;
  const isDebt = owe > receive;
  return (
    <Text className={cn("font-body-semibold", isDebt ? "text-destructive" : "text-success")}>
      {isDebt && messages.owe + " "}
      {amount}
    </Text>
  );
}
