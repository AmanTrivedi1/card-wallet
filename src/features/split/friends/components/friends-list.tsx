import type { ReactNode } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import {
  useConnections,
  useInviteAction,
} from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { setBlock } from "@/features/split/invitations/services/invitations.service";
import { cn } from "@/utils/cn";
import { FriendInitials } from "./friend-initials";
import { FriendRow } from "./friend-row";

export type FriendsListProps = { empty: ReactNode; balances?: Map<string, Breakdown[]> };
export function FriendsList({ empty, balances }: FriendsListProps) {
  const query = useConnections();
  const { busy, failed, run } = useInviteAction();
  const { friends = [], blocked = [] } = query.data ?? {};
  const active = friends.filter((friend) => !blocked.some((item) => item.id === friend.id));
  return (
    <View className="mt-4 gap-3">
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {failed && <Notice message={messages.failed} />}
      {query.data && !friends.length && !blocked.length ? empty : null}
      {active.length > 0 && (
        <>
          <FieldLabel label={messages.friends} />
          <View className="overflow-hidden rounded-xl border border-border bg-card px-3">
            {active.map((friend, index) => (
              <FriendRow
                key={friend.id}
                friend={friend}
                balances={balances?.get(friend.id)}
                hasDivider={index > 0}
              />
            ))}
          </View>
        </>
      )}
      {blocked.length > 0 && (
        <>
          <FieldLabel label={messages.blocked} />
          <View className="overflow-hidden rounded-xl border border-border bg-card px-3">
            {blocked.map((person, index) => (
              <View
                key={person.id}
                className={cn(
                  "min-h-15 flex-row items-center gap-2 py-2",
                  index > 0 && "border-t border-border",
                )}
              >
                <View className="size-9 items-center justify-center rounded-full bg-secondary">
                  <FriendInitials name={person.name} />
                </View>
                <Text className="flex-1 font-body-semibold text-md text-foreground">
                  {person.name}
                </Text>
                <Button
                  variant="link"
                  className="min-h-12"
                  disabled={busy}
                  title={messages.unblock}
                  accessibilityLabel={messages.unblock + " · " + person.name}
                  onPress={() =>
                    void run((user, signal) => setBlock(user, signal, person.id, false))
                  }
                />
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}
