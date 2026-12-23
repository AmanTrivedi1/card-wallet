import { Text, View } from "react-native";
import { DonutChart } from "./donut-chart";
import { BreakdownRow } from "./breakdown-row";
import { formatMoney } from "@/features/split/shared/money";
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
      <Text className="mt-space-3xl font-body text-caption text-muted-foreground">
        {messages.noShare}
      </Text>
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
          <Text className="mt-space-xl font-display text-display-sm tracking-display text-foreground">
            {share}
          </Text>
          <Text className="mt-space-xs font-body text-caption text-muted-foreground">
            {BREAKDOWN_MESSAGES.sharesUnavailable}
          </Text>
        </>
      )}
      <View className="mt-space-xl rounded-xl border border-border bg-card">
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
      </View>
    </>
  );
}
