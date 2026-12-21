import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { useGroups } from "@/features/split/groups/hooks/use-groups";
import { useConnections } from "@/features/split/invitations/hooks/use-invitations";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";

export function LedgerPicker() {
  const groups = useGroups();
  const connections = useConnections();
  const [search, setSearch] = useState("");
  const filter = search.trim().toLowerCase();
  const matches = (item: { name: string }) => item.name.toLowerCase().includes(filter);
  const availableGroups =
    groups.data?.pages.flat().filter((group) => group.creatorId && matches(group)) ?? [];
  const { friends = [], blocked = [] } = connections.data ?? {};
  const availableFriends = friends.filter(
    (friend) => matches(friend) && !blocked.some((person) => person.id === friend.id),
  );
  const loading = groups.isPending || connections.isPending;
  const failed = groups.isError || connections.isError;
  const empty = !loading && !failed && !availableGroups.length && !availableFriends.length;
  return (
    <FormScreen sensitive contentClassName="gap-4">
      <ExpenseHeading title={messages.split} accent={messages.with} />
      <FieldLabel label={messages.search} />
      <Input accessibilityLabel={messages.search} value={search} onChangeText={setSearch} />
      {loading && (
        <ActivityIndicator accessibilityLabel={messages.loading} className="text-accent" />
      )}
      {failed && (
        <>
          <Notice message={messages.failed} />
          <Button
            title={messages.retry}
            variant="link"
            onPress={() => {
              if (groups.isError) void groups.refetch();
              if (connections.isError) void connections.refetch();
            }}
          />
        </>
      )}
      {empty && (
        <Text className="font-body text-sm text-muted-foreground">
          {filter ? messages.noMatch : messages.empty}
        </Text>
      )}
      {availableGroups.length > 0 && (
        <>
          <FieldLabel label={messages.groups} />
          <View className="rounded-xl border border-border bg-card px-4">
            {availableGroups.map((group) => (
              <ExpenseRow
                key={group.id}
                title={group.name}
                icon={GROUP_ICONS[group.type]}
                onPress={() =>
                  router.navigate({
                    pathname: "/split/expenses/new",
                    params: { groupId: group.id },
                  })
                }
              />
            ))}
          </View>
        </>
      )}
      {groups.hasNextPage && (
        <Button
          title={messages.more}
          variant="link"
          loading={groups.isFetchingNextPage}
          onPress={() => void groups.fetchNextPage()}
        />
      )}
      {availableFriends.length > 0 && (
        <>
          <FieldLabel label={messages.friends} />
          <View className="rounded-xl border border-border bg-card px-4">
            {availableFriends.map((friend) => (
              <ExpenseRow
                key={friend.id}
                title={friend.name}
                onPress={() =>
                  router.navigate({
                    pathname: "/split/expenses/new",
                    params: { friendLedgerId: friend.ledger_id },
                  })
                }
              />
            ))}
          </View>
        </>
      )}
    </FormScreen>
  );
}
