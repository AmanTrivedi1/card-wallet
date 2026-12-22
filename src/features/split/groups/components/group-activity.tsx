import { router } from "expo-router";
import type { ReactNode } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { entryTitle, formatAmount } from "@/features/split/expenses/utils/payments";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useGroupActivity } from "@/features/split/groups/hooks/use-groups";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";

export type GroupActivityProps = { groupId?: string; empty?: ReactNode };

export function GroupActivity({ groupId, empty }: GroupActivityProps) {
  const query = useGroupActivity(groupId);
  const { user } = useAuth();
  if (query.isPending)
    return <ActivityIndicator className="my-8 text-accent" accessibilityLabel={messages.history} />;
  const events = query.data?.pages.flat();
  if (!query.isError && !events?.length) return empty ?? null;
  return (
    <View className="mt-4 gap-3">
      {events?.some((event) => event.expense_id) && <ScreenCaptureGuard />}
      <FieldLabel label={groupId ? messages.history : messages.recent} />
      {query.isError && (
        <>
          <Notice message={messages.activityError} />
          <Button
            title={messages.retry}
            loading={query.isFetching}
            variant="secondary"
            onPress={() =>
              void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
            }
          />
        </>
      )}
      {events?.map(({ expense_id: expenseId, settlement_id: paymentId, ...event }) => (
        <View key={event.id} className="gap-1 rounded-xl border border-border bg-card p-4">
          {!groupId && (
            <Text className="font-body-semibold text-md text-foreground">
              {event.split_ledgers.name}
            </Text>
          )}
          <Text className="font-body text-sm text-foreground">
            {event.event_type !== "declined" &&
              (event.actor_id === user?.id
                ? messages.you
                : (event.actor_alias ?? messages.formerMember)) + " "}
            {messages.events[event.event_type]}
          </Text>
          <Text className="font-body text-xs text-muted-foreground">
            {new Date(event.created_at).toLocaleString()}
          </Text>
          {paymentId && (
            <Button
              variant="link"
              title={SETTLEMENT_MESSAGES.view}
              onPress={() =>
                router.navigate({
                  pathname: "/split/settlements/[paymentId]",
                  params: { paymentId },
                })
              }
            />
          )}
          {expenseId && (
            <Button
              title={
                event.split_expenses
                  ? entryTitle(event.split_expenses.type, event.split_expenses.title) +
                    " · " +
                    formatAmount(event.split_expenses.total_minor)
                  : EXPENSE_MESSAGES.view
              }
              variant="link"
              onPress={() =>
                router.navigate({
                  pathname: "/split/expenses/[expenseId]",
                  params: { expenseId },
                })
              }
            />
          )}
        </View>
      ))}
      {query.hasNextPage && !query.isFetchNextPageError && (
        <Button
          title={messages.moreActivity}
          loading={query.isFetchingNextPage}
          variant="link"
          onPress={() => void query.fetchNextPage()}
        />
      )}
    </View>
  );
}
