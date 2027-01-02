import { formatPastDay } from "@/utils/date";
import { HistoryEntryRow } from "./history-entry-row";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenArea } from "@/components/ui/screen-area";
import { PersonRowsSkeleton } from "./person-rows-skeleton";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useAdminHistory } from "@/features/admin/hooks/use-admin";
import { searchIllustration } from "@/components/ui/illustrations";
import { HistoryList } from "@/features/split/shared/history-list";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

export function AdminHistoryList() {
  const query = useAdminHistory();
  return (
    <ScreenArea>
      <HistoryList
        header={
          <ScreenHeader
            back="/admin/home"
            title={messages.historyStart}
            accent={messages.historyAccent}
          />
        }
        query={query}
        onRefresh={query.refetch}
        items={query.data?.pages.flat() ?? []}
        groupOf={(entry) => formatPastDay(new Date(entry.createdAt))}
        empty={
          <EmptyState
            illustration={searchIllustration}
            title={messages.historyEmptyStart}
            accent={messages.historyEmptyAccent}
            description={messages.historyEmptyBody}
          />
        }
        skeleton={<PersonRowsSkeleton hasValue={false} />}
        moreSkeleton={<PersonRowsSkeleton count={2} hasValue={false} />}
        errorMessage={messages.historyFailed}
        renderItem={(entry) => <HistoryEntryRow entry={entry} />}
      />
    </ScreenArea>
  );
}
