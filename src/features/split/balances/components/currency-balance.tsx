import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { OtherCurrency } from "./other-currency";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import type { Total } from "@/features/split/balances/utils/balances";
import { totalDetail } from "@/features/split/balances/utils/format-balance";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type CurrencyBalanceProps = {
  total: Total;
  others: Total[];
  isFriend: boolean;
  action: ReactNode;
};

export function CurrencyBalance({ total, others, isFriend, action }: CurrencyBalanceProps) {
  const { currency, receive, owe, available, hasExpenses } = total;
  const net = receive - owe;
  const direction = net > 0 ? messages.receive : messages.owe;
  const status = net ? direction : receive ? messages.even : messages.settled;
  return (
    <View className="gap-space-xs rounded-xl border border-border bg-card p-card">
      <View className="flex-row flex-wrap items-center justify-between">
        <FieldLabel label={messages.net} hint={currency} />
        {action}
      </View>
      {!available || !hasExpenses ? (
        <Text className="font-body text-muted-foreground">
          {available ? messages.empty : messages.unavailable}
        </Text>
      ) : (
        <>
          <Text className="font-display text-display-md text-foreground">
            {formatMoney(Math.abs(net), currency)}
          </Text>
          <Text className="font-body text-sm text-muted-foreground">
            {others.length ? totalDetail(total) : status}
          </Text>
          {isFriend && net === 0 && receive > 0 && (
            <Text className="font-body text-sm text-muted-foreground">{messages.offset}</Text>
          )}
          {!isFriend && !others.length && (
            <View className="mt-space-xs flex-row flex-wrap gap-space-lg border-t border-border pt-space-sm">
              <View>
                <Text className="font-body text-sm text-muted-foreground">{messages.receive}</Text>
                <Text className="font-body-semibold text-accent">
                  {formatMoney(receive, currency)}
                </Text>
              </View>
              <View>
                <Text className="font-body text-sm text-muted-foreground">{messages.owe}</Text>
                <Text className="font-body-semibold text-destructive">
                  {formatMoney(owe, currency)}
                </Text>
              </View>
            </View>
          )}
        </>
      )}
      {others.length > 0 && (
        <View className="mt-space-xs flex-row flex-wrap gap-x-space-lg gap-y-space-2xs border-t border-border pt-space-sm">
          {others.map((other) => (
            <OtherCurrency key={other.currency} total={other} />
          ))}
        </View>
      )}
    </View>
  );
}
