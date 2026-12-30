import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useTheme } from "@/theme/use-theme";
import { ActivityRow } from "./activity-row";
import { Notice } from "@/components/ui/notice";
import { LedgerSettings } from "./ledger-settings";
import { GroupBalanceCard } from "./group-balance-card";
import { LedgerExpenseRow } from "./ledger-expense-row";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenArea } from "@/components/ui/screen-area";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ActivityRowsSkeleton } from "./activity-rows-skeleton";
import { splitTitle } from "@/features/split/shared/split-title";
import { ListHeading } from "@/features/split/shared/list-heading";
import { HistoryList } from "@/features/split/shared/history-list";
import type { Group } from "@/features/split/groups/groups.schemas";
import { formatMonth } from "@/features/split/shared/expense-month";
import { timelineIllustration } from "@/components/ui/illustrations";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { SEARCH_MESSAGES } from "@/features/split/search/search.messages";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { useSavedMessage } from "@/features/split/expenses/hooks/use-expenses";
import { InviteSheet } from "@/features/split/invitations/components/invite-sheet";
import { useAllMembers } from "@/features/split/invitations/hooks/use-invitations";
import { ChartPie, Search, Settings, SlidersHorizontal } from "lucide-react-native";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { useGroupActivity, useGroupExpenses } from "@/features/split/groups/hooks/use-groups";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";

const views = [
  { value: "expenses", label: EXPENSE_MESSAGES.history },
  { value: "activity", label: messages.activity },
] as const;
type LedgerView = (typeof views)[number]["value"];
type Sheet = "settings" | "members" | "invite";

export type GroupLedgerProps = { group: Group };
export function GroupLedger({ group }: GroupLedgerProps) {
  const { colors } = useTheme();
  const user = useSplitUser();
  const savedMessage = useSavedMessage();
  const members = useAllMembers(group.id);
  const query = useGroupExpenses(group.id);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [filters, setFilters] = useState(false);
  const [view, setView] = useState<LedgerView>("expenses");
  const activity = view === "activity";
  const history = useGroupActivity(group.id, activity);
  const names = new Map(members.data?.map((member) => [member.user_id, member.display_alias]));
  const expenses = query.data?.pages.flat() ?? [];
  const events = history.data?.pages.flat() ?? [];
  const latest = expenses[0];
  const title = latest ? formatMonth(latest.occurred_on) : EXPENSE_MESSAGES.history;
  const close = () => setSheet(null);
  if (!user) return null;

  const header = (
    <View className="gap-space-md">
      <ScreenHeader
        back="/split"
        {...splitTitle(group.name)}
        action={
          <IconButton
            icon={Settings}
            label={messages.settings}
            variant="square"
            onPress={() => setSheet("settings")}
          />
        }
      />
      {savedMessage && <Notice variant="success" message={savedMessage} />}
      <GroupBalanceCard
        group={group}
        count={members.data?.filter((member) => member.status === "active").length}
        onMembers={() => setSheet("members")}
      />
      <ListHeading title={activity ? messages.activity : title}>
        <IconButton
          icon={Search}
          label={SEARCH_MESSAGES.open}
          color={colors.mutedForeground}
          onPress={() =>
            router.navigate({ pathname: "/split/search", params: { group: group.id } })
          }
        />
        <IconButton
          icon={ChartPie}
          label={messages.totals}
          color={colors.mutedForeground}
          onPress={() =>
            router.navigate({
              pathname: "/analytics/split",
              params: { group: group.id, view: "totals" },
            })
          }
        />
        <IconButton
          icon={SlidersHorizontal}
          label={messages.filter}
          color={filters || activity ? colors.accent : colors.mutedForeground}
          accessibilityState={{ expanded: filters }}
          className="-mr-space-sm"
          onPress={() => setFilters(!filters)}
        />
      </ListHeading>
      {filters && <SegmentedControl<LedgerView> segments={views} value={view} onChange={setView} />}
    </View>
  );

  return (
    <ScreenArea>
      <View className="flex-1">
        {activity ? (
          <>
            {events.some((event) => event.expense_id) && <ScreenCaptureGuard />}
            <HistoryList
              header={header}
              startAtTop={!!savedMessage}
              query={history}
              items={events}
              empty={
                <EmptyState
                  illustration={timelineIllustration}
                  title={messages.activityEmptyTitle}
                  accent={messages.emptyAccent}
                  description={messages.activityEmptyHint}
                />
              }
              skeleton={
                <View className="pt-space-sm">
                  <ActivityRowsSkeleton />
                </View>
              }
              errorMessage={messages.activityError}
              moreLabel={messages.moreActivity}
              renderItem={(event) => (
                <ActivityRow className="mt-space-sm" event={event} userId={user.id} />
              )}
            />
          </>
        ) : (
          <HistoryList
            header={header}
            startAtTop={!!savedMessage}
            query={query}
            items={expenses}
            empty={
              <EmptyState
                illustration={timelineIllustration}
                title={messages.emptyTitle}
                accent={messages.emptyAccent}
                description={messages.emptyHint}
              />
            }
            skeleton={<DatedExpenseRowsSkeleton />}
            errorMessage={messages.expenseError}
            renderItem={(expense) => (
              <LedgerExpenseRow expense={expense} userId={user.id} names={names} />
            )}
          />
        )}
        <AddExpenseButton params={{ groupId: group.id }} />
      </View>
      {(sheet === "members" || sheet === "settings") && (
        <LedgerSettings
          group={group}
          membersOnly={sheet === "members"}
          onClose={close}
          onInvite={() => setSheet("invite")}
        />
      )}
      {sheet === "invite" && <InviteSheet groupId={group.id} onClose={close} />}
    </ScreenArea>
  );
}
