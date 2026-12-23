import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { formatPaise } from "@/features/statements/utils/money";
import type { StatementSpend } from "@/features/statements/utils/statement-spend";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";

export type StatementSpendCardProps = {
  spend: StatementSpend;
  className?: string;
};

export function StatementSpendCard({ spend, className }: StatementSpendCardProps) {
  return (
    <View className={cn("rounded-xl border border-border bg-card p-space-lg", className)}>
      <FieldLabel label={STATEMENT_REVIEW_MESSAGES.netSpend} />
      <Text className="mt-space-xs font-display text-display-md tracking-display text-foreground">
        {formatPaise(spend.netSpendPaise)}
      </Text>

      <View className="mt-space-md gap-space-sm border-t border-border pt-space-md">
        <View className="flex-row justify-between">
          <Text className="font-body text-md text-foreground">
            {STATEMENT_REVIEW_MESSAGES.purchases}
          </Text>
          <Text className="font-body-medium text-md text-foreground">
            {formatPaise(spend.purchasesPaise)}
          </Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="font-body text-md text-foreground">
            {STATEMENT_REVIEW_MESSAGES.refunds}
          </Text>
          <Text className="font-body-medium text-md text-foreground">
            {spend.refundsPaise > 0 ? `−${formatPaise(spend.refundsPaise)}` : formatPaise(0)}
          </Text>
        </View>
      </View>

      <Text className="mt-space-md border-t border-border pt-space-sm font-body text-caption text-muted-foreground">
        {STATEMENT_REVIEW_MESSAGES.paymentsExcluded}
      </Text>
    </View>
  );
}
