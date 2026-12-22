import { useLocalSearchParams } from "expo-router";
import { ExpenseSearch } from "@/features/split/search/components/expense-search";
import { searchParams } from "@/features/split/search/search.schemas";
import { NO_FILTERS } from "@/features/split/search/utils/search-options";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export default function ExpenseSearchScreen() {
  const user = useSplitUser();
  const params = searchParams.parse(useLocalSearchParams());
  if (!user) return null;
  return (
    <ExpenseSearch key={user.id} userId={user.id} initialFilters={{ ...NO_FILTERS, ...params }} />
  );
}
