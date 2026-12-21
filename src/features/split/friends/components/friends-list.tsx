import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { summarize } from "@/features/split/balances/utils/balances";
import { formatTotal } from "@/features/split/balances/utils/format-balance";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GroupActivity } from "@/features/split/groups/components/group-activity";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { InviteButton } from "@/features/split/invitations/components/invite-button";
import {
  useConnections,
  useInviteAction,
} from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { setBlock } from "@/features/split/invitations/services/invitations.service";

export type FriendsListProps = { empty: ReactNode; balances?: Map<string, Breakdown[]> };
export function FriendsList({ empty, balances }: FriendsListProps) {
  const query = useConnections();
  const [historyId, setHistoryId] = useState<string | null>(null);
  const { busy, failed, run } = useInviteAction();
  const { friends = [], blocked = [] } = query.data ?? {};
  const active = friends.filter((friend) => !blocked.some((item) => item.id === friend.id));
  return (
    <View className="mt-4 gap-3">
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {failed && <Notice message={messages.failed} />}
      {query.data && !friends.length && !blocked.length ? empty : null}
      <InviteButton />
      {active.length > 0 && <FieldLabel label={messages.friends} />}
      {active.map((friend) => (
        <View key={friend.id}>
          <View className="flex-row items-center gap-2 rounded-xl border border-border bg-card p-3">
            <View className="flex-1">
              <Pressable
                accessibilityRole="button"
                className="min-h-12 justify-center active:opacity-70"
                onPress={() =>
                  router.navigate({
                    pathname: "/split/friends/[friendId]",
                    params: { friendId: friend.id },
                  })
                }
              >
                <Text className="font-body-semibold text-md text-foreground">{friend.name}</Text>
                {summarize(balances?.get(friend.id) ?? []).map((total) => (
                  <Text
                    key={total.currency}
                    className={
                      total.owe > total.receive
                        ? "font-body text-sm text-destructive"
                        : "font-body text-sm text-accent"
                    }
                  >
                    {formatTotal(total)}
                  </Text>
                ))}
              </Pressable>
              <Button
                variant="link"
                className="self-start"
                title={
                  historyId === friend.ledger_id
                    ? EXPENSE_MESSAGES.hideHistory
                    : EXPENSE_MESSAGES.history
                }
                onPress={() =>
                  setHistoryId(historyId === friend.ledger_id ? null : friend.ledger_id)
                }
              />
              <Button
                variant="link"
                className="self-start"
                icon={Plus}
                title={EXPENSE_MESSAGES.add}
                accessibilityLabel={EXPENSE_MESSAGES.add + " · " + friend.name}
                onPress={() =>
                  router.navigate({
                    pathname: "/split/expenses/new",
                    params: { friendLedgerId: friend.ledger_id },
                  })
                }
              />
            </View>
            <Button
              variant="link"
              disabled={busy}
              title={messages.block}
              onPress={() => void run((user, signal) => setBlock(user, signal, friend.id, true))}
            />
          </View>
          {historyId === friend.ledger_id && (
            <GroupActivity
              groupId={friend.ledger_id}
              empty={
                <Text className="mt-3 font-body text-sm text-muted-foreground">
                  {GROUP_MESSAGES.emptyHistory}
                </Text>
              }
            />
          )}
        </View>
      ))}
      {blocked.length > 0 && <FieldLabel label={messages.blocked} />}
      {blocked.map((person) => (
        <View
          key={person.id}
          className="flex-row items-center gap-2 rounded-xl border border-border bg-card p-3"
        >
          <Text className="flex-1 font-body-semibold text-md text-foreground">{person.name}</Text>
          <Button
            variant="link"
            disabled={busy}
            title={messages.unblock}
            onPress={() => void run((user, signal) => setBlock(user, signal, person.id, false))}
          />
        </View>
      ))}
      {(friends.length > 0 || blocked.length > 0) && (
        <Text className="font-body text-sm text-muted-foreground">{messages.blockNote}</Text>
      )}
    </View>
  );
}
