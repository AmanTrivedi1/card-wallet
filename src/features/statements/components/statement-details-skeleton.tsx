import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { TransactionRowSkeleton } from "./transaction-row-skeleton";
import {
  STATEMENT_DETAILS_MESSAGES,
  STATEMENT_REVIEW_MESSAGES,
} from "@/features/statements/statements.messages";

/** Matches StatementDetailsView: StatementCardRow, StatementSpendCard and the transactions. */
export function StatementDetailsSkeleton() {
  return (
    <Screen>
      <ScreenHeader
        back="/home"
        title={STATEMENT_DETAILS_MESSAGES.titleStart}
        accent={STATEMENT_DETAILS_MESSAGES.titleAccent}
      />
      <SkeletonGroup>
        <Skeleton text="type-description" className="mt-space-xs mb-space-xl w-1/2" />
        <Card className="flex-row items-center gap-space-md">
          <Skeleton className="h-12 w-16 rounded-lg" />
          <View className="flex-1">
            <Skeleton text="type-item" className="w-2/3" />
            <Skeleton text="type-caption" className="mt-space-3xs w-1/4" />
          </View>
        </Card>
        <Card variant="summary" className="mt-space-md">
          <FieldLabel label={STATEMENT_REVIEW_MESSAGES.netSpend} />
          <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
          <View className="mt-space-md gap-space-sm border-t border-border pt-space-md">
            {[STATEMENT_REVIEW_MESSAGES.purchases, STATEMENT_REVIEW_MESSAGES.refunds].map(
              (label) => (
                <View key={label} className="flex-row justify-between">
                  <Text className="type-body text-foreground">{label}</Text>
                  <Skeleton text="type-value" className="w-20" />
                </View>
              ),
            )}
          </View>
          <Text className="mt-space-md border-t border-border pt-space-sm type-caption text-muted-foreground">
            {STATEMENT_REVIEW_MESSAGES.paymentsExcluded}
          </Text>
        </Card>
        <FieldLabel className="mt-space-xl" label={STATEMENT_REVIEW_MESSAGES.transactions} />
        {[0, 1, 2, 3].map((index) => (
          <TransactionRowSkeleton key={index} className="mt-space-sm" />
        ))}
      </SkeletonGroup>
    </Screen>
  );
}
