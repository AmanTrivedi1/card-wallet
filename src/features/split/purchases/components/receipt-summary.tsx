import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import { CURRENCIES } from "@/features/split/shared/currencies";
import { formatStatementDate } from "@/features/statements/utils/statement-date";
import type { useSharedReceipt } from "@/features/split/purchases/hooks/use-shared-receipt";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export type ReceiptSummaryProps = Pick<
  ReturnType<typeof useSharedReceipt>,
  "name" | "amounts" | "amountPaise" | "typedAmount" | "chooseAmount" | "typeAmount"
> & { date: string };

export function ReceiptSummary({
  name,
  date,
  amounts,
  amountPaise,
  typedAmount,
  chooseAmount,
  typeAmount,
}: ReceiptSummaryProps) {
  if (!amounts.length) return <Notice message={messages.unreadable} />;
  return (
    <Card>
      <FieldLabel label={`${name} · ${formatStatementDate(date)}`} />
      {amounts.length === 1 && amountPaise ? (
        <Text className="mt-space-2xs type-amount text-foreground">
          {formatMoney(amountPaise, "INR")}
        </Text>
      ) : (
        <>
          <Text className="mt-space-2xs type-item text-foreground">{messages.whichAmount}</Text>
          <View
            accessibilityRole="radiogroup"
            className="mt-space-sm flex-row flex-wrap gap-space-xs"
          >
            {amounts.map((amount) => (
              <Chip
                key={amount}
                className="flex-1"
                label={formatMoney(amount, "INR")}
                selected={amount === amountPaise}
                onPress={() => chooseAmount(amount)}
              />
            ))}
            {typedAmount === null ? (
              <Chip
                className="w-full"
                label={messages.otherAmount}
                onPress={() => typeAmount("")}
              />
            ) : (
              <View className="h-touch w-full flex-row items-center rounded-lg border border-accent bg-card px-space-sm">
                <Text className="type-value text-foreground">{CURRENCIES.INR.symbol}</Text>
                <Input
                  autoFocus
                  accessibilityLabel={messages.otherAmount}
                  keyboardType="decimal-pad"
                  className="h-full flex-1 border-0 bg-transparent px-space-2xs"
                  value={typedAmount}
                  onChangeText={typeAmount}
                />
              </View>
            )}
          </View>
        </>
      )}
    </Card>
  );
}
