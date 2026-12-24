import { useState } from "react";
import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ActivityRow } from "./activity-row";
import { LedgerHeader } from "./ledger-header";
import { LedgerSettings } from "./ledger-settings";
import { Pressable, Text, View } from "react-native";
import { LedgerExpenseRow } from "./ledger-expense-row";
import { EmptyState } from "@/components/ui/empty-state";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityRowsSkeleton } from "./activity-rows-skeleton";
import { HistoryList } from "@/features/split/shared/history-list";
import type { Group } from "@/features/split/groups/groups.schemas";
import { formatMonth } from "@/features/split/shared/expense-month";
import { timelineIllustration } from "@/components/ui/illustrations";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ChartPie, Search, SlidersHorizontal } from "lucide-react-native";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { SEARCH_MESSAGES } from "@/features/split/search/search.messages";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { InviteSheet } from "@/features/split/invitations/components/invite-sheet";
import { useAllMembers } from "@/features/split/invitations/hooks/use-invitations";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { GroupBalanceLink } from "@/features/split/balances/components/group-balance-link";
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
    <>
      <LedgerHeader
        group={group}
        count={members.data?.filter((member) => member.status === "active").length}
        onMembers={() => setSheet("members")}
        onSettings={() => setSheet("settings")}
      />
      <GroupBalanceLink groupId={group.id} />
      <View className="mx-space-md min-h-row-compact flex-row items-center justify-between border-b border-border">
        <Text accessibilityRole="header" className="flex-1 type-section text-foreground">
          {activity ? messages.activity : title}
        </Text>
        <Pressable
          accessibilityLabel={SEARCH_MESSAGES.open}
          accessibilityRole="button"
          className="size-touch items-center justify-center active:opacity-70"
          onPress={() =>
            router.navigate({ pathname: "/split/search", params: { group: group.id } })
          }
        >
          <Search color={colors.mutedForeground} size={ICON_SIZE.lg} />
        </Pressable>
        <Pressable
          accessibilityLabel={messages.totals}
          accessibilityRole="button"
          className="size-touch items-center justify-center active:opacity-70"
          onPress={() =>
            router.navigate({
              pathname: "/analytics/split",
              params: { group: group.id, view: "totals" },
            })
          }
        >
          <ChartPie color={colors.mutedForeground} size={ICON_SIZE.lg} />
        </Pressable>
        <Pressable
          accessibilityLabel={messages.filter}
          accessibilityRole="button"
          accessibilityState={{ expanded: filters }}
          className="-mr-space-xs size-touch items-center justify-center active:opacity-70"
          onPress={() => setFilters(!filters)}
        >
          <SlidersHorizontal
            size={ICON_SIZE.lg}
            color={filters || activity ? colors.accent : colors.mutedForeground}
          />
        </Pressable>
      </View>
      {filters && (
        <SegmentedControl<LedgerView>
          className="mx-space-md my-space-xs"
          segments={views}
          value={view}
          onChange={setView}
        />
      )}
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1">
        {activity ? (
          <>
            {events.some((event) => event.expense_id) && <ScreenCaptureGuard />}
            <HistoryList
              header={header}
              query={history}
              items={events}
              empty={messages.noActivity}
              skeleton={
                <View className="pt-space-sm">
                  <ActivityRowsSkeleton className="mx-space-md" />
                </View>
              }
              errorMessage={messages.activityError}
              moreLabel={messages.moreActivity}
              renderItem={(event) => (
                <ActivityRow className="mx-space-md mt-space-sm" event={event} userId={user.id} />
              )}
            />
          </>
        ) : (
          <HistoryList
            header={header}
            query={query}
            items={expenses}
            empty={
              <EmptyState
                className="px-screen"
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
    </SafeAreaView>
  );
}
