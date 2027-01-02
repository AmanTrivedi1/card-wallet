import { useState } from "react";
import { router } from "expo-router";
import { PersonRow } from "./person-row";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenArea } from "@/components/ui/screen-area";
import { SelectSheet } from "@/components/ui/select-sheet";
import { PersonRowsSkeleton } from "./person-rows-skeleton";
import { SearchHeader } from "@/components/ui/search-header";
import { FilterButton } from "@/components/ui/filter-button";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import { searchIllustration } from "@/components/ui/illustrations";
import { HistoryList } from "@/features/split/shared/history-list";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";
import { useAdminSummary, usePeople } from "@/features/admin/hooks/use-admin";
import { PEOPLE_FILTERS, type PeopleFilter } from "@/features/admin/admin.schemas";

const TYPING_DELAY_MS = 400;

const FILTER_OPTIONS = PEOPLE_FILTERS.map((id) => ({ id, label: messages.filters[id] }));

export function PeopleList() {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<PeopleFilter>("all");
  const [isFiltering, setIsFiltering] = useState(false);
  const { data: summary, refetch: refetchSummary } = useAdminSummary();
  const query = usePeople(useDebouncedValue(text.trim(), TYPING_DELAY_MS) ?? "", filter);
  const isFiltered = filter !== "all";

  return (
    <ScreenArea>
      <HistoryList
        header={
          <SearchHeader
            className="mb-space-md"
            back="/admin/home"
            title={messages.peopleStart}
            accent={messages.peopleAccent}
            placeholder={messages.search}
            search={text}
            onSearch={setText}
            summary={
              isFiltered
                ? messages.filters[filter]
                : text
                  ? messages.results
                  : summary
                    ? messages.countPeople(summary.people)
                    : messages.counting
            }
            onClearFilters={isFiltered ? () => setFilter("all") : undefined}
            action={
              <FilterButton
                value={messages.filters[filter]}
                isActive={isFiltered}
                onPress={() => setIsFiltering(true)}
              />
            }
          />
        }
        query={query}
        onRefresh={() => Promise.all([query.refetch(), refetchSummary()])}
        items={query.data?.pages.flat() ?? []}
        empty={
          <EmptyState
            illustration={searchIllustration}
            title={messages.emptyStart}
            accent={messages.emptyAccent}
            description={messages.emptyBody}
          />
        }
        skeleton={<PersonRowsSkeleton />}
        moreSkeleton={<PersonRowsSkeleton count={2} />}
        errorMessage={messages.loadFailed}
        renderItem={(person) => (
          <PersonRow
            person={person}
            onPress={() =>
              router.navigate({
                pathname: "/admin/person/[personId]",
                params: { personId: person.id },
              })
            }
          />
        )}
      />
      <SelectSheet
        isOpen={isFiltering}
        title={messages.filterTitle}
        options={FILTER_OPTIONS}
        selectedId={filter}
        onSelect={(id) => setFilter(PEOPLE_FILTERS.find((option) => option === id) ?? "all")}
        onClose={() => setIsFiltering(false)}
      />
    </ScreenArea>
  );
}
