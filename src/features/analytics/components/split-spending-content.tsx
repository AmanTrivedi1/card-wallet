import { Text, View } from "react-native";
import { SplitTrend } from "./split-trend";
import { SplitTotals } from "./split-totals";
import { Button } from "@/components/ui/button";
import { SplitCategories } from "./split-categories";
import { SelectField } from "@/components/ui/select-field";
import { formatMonth } from "@/features/analytics/utils/months";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";
import type {
  SplitSpendingState,
  SplitSpendingTab,
} from "@/features/analytics/hooks/use-split-spending";

const TABS: readonly { value: SplitSpendingTab; label: string }[] = [
  { value: "trends", label: messages.trends },
  { value: "categories", label: messages.categories },
  { value: "totals", label: messages.totals },
];

export type SplitSpendingContentProps = { spending: SplitSpendingState };

export function SplitSpendingContent({ spending }: SplitSpendingContentProps) {
  const { currencies, currency, isEmpty, view } = spending;
  return (
    <>
      <SegmentedControl
        className="mt-space-lg"
        segments={TABS}
        value={view}
        onChange={spending.setView}
      />
      <View className="mt-space-md flex-row gap-space-sm">
        <SelectField
          className="flex-1"
          label={messages.group}
          anyLabel={messages.allGroups}
          options={spending.groups}
          value={spending.groupId}
          onChange={spending.selectGroup}
        />
        <SelectField
          className="flex-1"
          label={messages.month}
          anyLabel={messages.allTime}
          options={spending.months.map((month) => ({ id: month, label: formatMonth(month) }))}
          value={spending.month}
          onChange={spending.selectMonth}
        />
      </View>
      {currencies.length > 1 && (
        <SelectField
          className="mt-space-sm"
          label={messages.currency}
          options={currencies.map((code) => ({ id: code, label: code }))}
          value={currency}
          onChange={spending.selectCurrency}
        />
      )}
      {isEmpty ? (
        <Text className="mt-space-3xl font-body text-caption text-muted-foreground">
          {messages.empty}
        </Text>
      ) : (
        <>
          {view === "trends" && <SplitTrend spending={spending} />}
          {view === "categories" && <SplitCategories spending={spending} />}
          {view === "totals" && <SplitTotals spending={spending} />}
          <Button
            className="mt-space-md"
            title={messages.viewExpenses}
            variant="link"
            onPress={() => spending.openSearch()}
          />
        </>
      )}
    </>
  );
}
