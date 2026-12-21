import { router } from "expo-router";
import { Plus, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { GroupBalanceLink } from "@/features/split/balances/components/group-balance-link";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroupExpenses } from "@/features/split/groups/hooks/use-groups";
import { InviteSheet } from "@/features/split/invitations/components/invite-sheet";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useTheme } from "@/theme/use-theme";
import { GroupActivity } from "./group-activity";
import { LedgerExpenseRow } from "./ledger-expense-row";
import { LedgerHeader } from "./ledger-header";
import { LedgerSettings } from "./ledger-settings";

const views = [
  { value: "expenses", label: EXPENSE_MESSAGES.history },
  { value: "activity", label: messages.activity },
] as const;
type LedgerView = (typeof views)[number]["value"];
type Sheet = "settings" | "members" | "invite";
const monthTitle = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export type GroupLedgerProps = { group: Group };
export function GroupLedger({ group }: GroupLedgerProps) {
  const { colors } = useTheme();
  const user = useSplitUser();
  const members = useMembers(group.id);
  const query = useGroupExpenses(group.id);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [filters, setFilters] = useState(false);
  const [view, setView] = useState<LedgerView>("expenses");
  const names = new Map(members.data?.map((member) => [member.user_id, member.display_alias]));
  const expenses = query.data?.pages.flat() ?? [];
  const activity = view === "activity";
  const latest = expenses[0];
  const title = latest
    ? monthTitle.format(new Date(latest.occurred_on + "T12:00:00"))
    : EXPENSE_MESSAGES.history;
  const close = () => setSheet(null);
  if (!user) return null;

  const header = (
    <>
      <LedgerHeader
        group={group}
        count={members.data?.length}
        onMembers={() => setSheet("members")}
        onSettings={() => setSheet("settings")}
      />
      <GroupBalanceLink groupId={group.id} />
      <View className="mx-4 min-h-14 flex-row items-center justify-between border-b border-border">
        <Text accessibilityRole="header" className="flex-1 font-display text-xl text-foreground">
          {activity ? messages.activity : title}
        </Text>
        <Pressable
          accessibilityLabel={messages.filter}
          accessibilityRole="button"
          accessibilityState={{ expanded: filters }}
          className="-mr-2 size-12 items-center justify-center active:opacity-70"
          onPress={() => setFilters(!filters)}
        >
          <SlidersHorizontal
            size={21}
            color={filters || activity ? colors.accent : colors.mutedForeground}
          />
        </Pressable>
      </View>
      {filters && (
        <SegmentedControl<LedgerView>
          className="mx-4 my-2"
          segments={views}
          value={view}
          onChange={setView}
        />
      )}
      {activity && (
        <View className="px-4">
          <GroupActivity groupId={group.id} />
        </View>
      )}
      {!activity && query.isPending && <ActivityIndicator className="my-6 text-accent" />}
      {!activity && query.isSuccess && !latest && (
        <Text className="p-4 font-body text-muted-foreground">{messages.emptyHistory}</Text>
      )}
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1">
        <FlatList
          data={activity ? [] : expenses}
          ListHeaderComponent={header}
          contentContainerClassName="pb-28"
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => {
            const startsMonth =
              index > 0 &&
              item.occurred_on.slice(0, 7) !== expenses[index - 1].occurred_on.slice(0, 7);
            return (
              <>
                {startsMonth && (
                  <Text
                    accessibilityRole="header"
                    className="mx-4 pt-5 pb-2 font-display text-xl text-foreground"
                  >
                    {monthTitle.format(new Date(item.occurred_on + "T12:00:00"))}
                  </Text>
                )}
                <LedgerExpenseRow expense={item} userId={user.id} names={names} />
              </>
            );
          }}
          ListFooterComponent={
            !activity ? (
              <View className="mx-4 mt-3">
                {query.isError ? (
                  <>
                    <Notice message={messages.expenseError} />
                    <Button
                      title={messages.retry}
                      variant="link"
                      loading={query.isFetching}
                      onPress={() =>
                        void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
                      }
                    />
                  </>
                ) : query.hasNextPage ? (
                  <Button
                    variant="link"
                    title={messages.earlier}
                    loading={query.isFetchingNextPage}
                    onPress={() => void query.fetchNextPage()}
                  />
                ) : null}
              </View>
            ) : undefined
          }
        />
        {group.creatorId && (
          <Button
            className="absolute right-4 bottom-4 h-12 rounded-full px-5 shadow-md"
            icon={Plus}
            title={EXPENSE_MESSAGES.add}
            onPress={() =>
              router.navigate({ pathname: "/split/expenses/new", params: { groupId: group.id } })
            }
          />
        )}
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
