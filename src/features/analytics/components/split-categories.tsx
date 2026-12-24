import { Text, View } from "react-native";
import { DonutChart } from "./donut-chart";
import { Card } from "@/components/ui/card";
import { BreakdownRow } from "./breakdown-row";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/features/split/shared/money";
import { statementIllustration } from "@/components/ui/illustrations";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { useSplitCategoryColors } from "@/features/analytics/hooks/use-split-category-colors";
import {
  BREAKDOWN_MESSAGES,
  SPLIT_SPENDING_MESSAGES as messages,
} from "@/features/analytics/analytics.messages";

export type SplitCategoriesProps = { spending: SplitSpendingState };

export function SplitCategories({ spending }: SplitCategoriesProps) {
  const colorOf = useSplitCategoryColors();
  const { categories, categoryShares, currency, totals } = spending;
  const share = formatMoney(totals.share, currency);

  if (!categories.length)
    return (
      <EmptyState
        className="mt-space-xl"
        illustration={statementIllustration}
        title={messages.noShareTitle}
        accent={messages.noShareAccent}
        description={messages.noShare}
      />
    );
  return (
    <>
      {categoryShares ? (
        <View className="mt-space-xl">
          <DonutChart
            slices={categoryShares.map((row) => ({
              id: row.category,
              share: row.share,
              color: colorOf(row.category),
            }))}
            centerValue={share}
            centerLabel={messages.yourShare}
            accessibilityLabel={`${messages.yourShare} ${share}`}
          />
        </View>
      ) : (
        <>
          <Text className="mt-space-xl type-amount-sm text-foreground">{share}</Text>
          <Text className="mt-space-xs type-caption text-muted-foreground">
            {BREAKDOWN_MESSAGES.sharesUnavailable}
          </Text>
        </>
      )}
      <Card variant="flush" className="mt-space-xl">
        {categories.map((row, index) => (
          <BreakdownRow
            key={row.category}
            label={EXPENSE_MESSAGES.categories[row.category]}
            amount={formatMoney(row.paise, currency)}
            share={categoryShares?.[index]?.share ?? null}
            color={colorOf(row.category)}
            hasDivider={index > 0}
            onPress={() => spending.openSearch(row.category)}
          />
        ))}
      </Card>
    </>
  );
}
