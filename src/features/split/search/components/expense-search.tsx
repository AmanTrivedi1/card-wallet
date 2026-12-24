import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import { usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { Pressable, Text, View } from "react-native";
import { SearchFilterForm } from "./search-filter-form";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import { searchIllustration } from "@/components/ui/illustrations";
import { HistoryList } from "@/features/split/shared/history-list";
import { formatMonth } from "@/features/split/shared/expense-month";
import { ChevronRight, SlidersHorizontal } from "lucide-react-native";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import type { SearchFilters } from "@/features/split/search/search.schemas";
import { useExpenseSearch } from "@/features/split/search/hooks/use-expense-search";
import { useSearchOptions } from "@/features/split/search/hooks/use-search-options";
import { SEARCH_MESSAGES as messages } from "@/features/split/search/search.messages";
import { LedgerExpenseRow } from "@/features/split/groups/components/ledger-expense-row";
import { describeFilters, NO_FILTERS } from "@/features/split/search/utils/search-options";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";

const TYPING_DELAY_MS = 400;

export type ExpenseSearchProps = { userId: string; initialFilters: SearchFilters };

export function ExpenseSearch({ userId, initialFilters }: ExpenseSearchProps) {
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [isFiltering, setIsFiltering] = useState(false);
  const options = useSearchOptions(userId);
  const query = useExpenseSearch(useDebouncedValue(text.trim(), TYPING_DELAY_MS) ?? "", filters);
  usePreventRemove(isFiltering, () => setIsFiltering(false));

  if (isFiltering)
    return (
      <SearchFilterForm
        filters={filters}
        options={options}
        onApply={(next) => {
          setFilters(next);
          setIsFiltering(false);
        }}
      />
    );

  const expenses = query.data?.pages.flat() ?? [];
  const latest = expenses[0];
  const summary = describeFilters(filters, options.groups, options.people);
  const clear = () => {
    setText("");
    setFilters(NO_FILTERS);
  };
  const header = (
    <View className="gap-space-sm px-space-md pt-screen-top">
      <ScreenHeader back="/split" title={messages.title} accent={messages.titleAccent} />
      <Input
        accessibilityLabel={messages.placeholder}
        autoCorrect={false}
        maxLength={120}
        placeholder={messages.placeholder}
        returnKeyType="search"
        value={text}
        onChangeText={setText}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={messages.filters}
        accessibilityValue={{ text: summary ?? messages.allExpenses }}
        className="min-h-touch flex-row items-center gap-space-sm rounded-md border border-border bg-card px-space-md py-space-xs active:opacity-70"
        onPress={() => setIsFiltering(true)}
      >
        <SlidersHorizontal
          color={summary ? colors.accent : colors.mutedForeground}
          size={ICON_SIZE.lg}
        />
        <Text className="flex-1 type-value text-foreground">{summary ?? messages.allExpenses}</Text>
        <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
      </Pressable>
      {summary && (latest || !query.isSuccess) && (
        <Button title={messages.clear} variant="link" onPress={() => setFilters(NO_FILTERS)} />
      )}
      <Text
        accessibilityRole="header"
        className="border-b border-border py-space-xs type-section text-foreground"
      >
        {latest ? formatMonth(latest.occurred_on) : messages.results}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <ScreenCaptureGuard />
      <HistoryList
        header={header}
        query={query}
        items={expenses}
        empty={
          <EmptyState
            className="px-screen"
            illustration={searchIllustration}
            title={messages.emptyTitle}
            accent={messages.emptyAccent}
            description={messages.empty}
          >
            {(summary || text) && <Button title={messages.clear} onPress={clear} />}
          </EmptyState>
        }
        skeleton={<DatedExpenseRowsSkeleton hasContext />}
        errorMessage={messages.failed}
        renderItem={(expense) => (
          <LedgerExpenseRow
            expense={expense}
            userId={userId}
            names={options.people}
            context={
              expense.split_ledgers.kind === "group" ? expense.split_ledgers.name : messages.direct
            }
          />
        )}
      />
    </SafeAreaView>
  );
}
