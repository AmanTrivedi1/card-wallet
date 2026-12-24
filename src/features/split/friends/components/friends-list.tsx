import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { FriendRow } from "./friend-row";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FriendInitials } from "./friend-initials";
import { FieldLabel } from "@/components/ui/field-label";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { CompactListSkeleton } from "@/features/split/shared/compact-list-skeleton";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { useConnections, useSetBlock } from "@/features/split/invitations/hooks/use-invitations";

export type FriendsListProps = { empty: ReactNode; balances?: Map<string, Breakdown[]> };
export function FriendsList({ empty, balances }: FriendsListProps) {
  const query = useConnections();
  const { save, busy, failed } = useSetBlock();
  const { friends = [], blocked = [] } = query.data ?? {};
  const active = friends.filter((friend) => !friend.isBlocked);
  return (
    <View className="mt-space-md gap-space-sm">
      {query.isPending && <CompactListSkeleton label={messages.friends} />}
      {failed && <Notice message={messages.failed} />}
      {query.data && !friends.length && !blocked.length ? empty : null}
      {active.length > 0 && (
        <>
          <FieldLabel label={messages.friends} />
          <Card variant="list">
            {active.map((friend, index) => (
              <FriendRow
                key={friend.id}
                friend={friend}
                balances={balances?.get(friend.id)}
                hasDivider={index > 0}
              />
            ))}
          </Card>
        </>
      )}
      {blocked.length > 0 && (
        <>
          <FieldLabel label={messages.blocked} />
          <Card variant="list">
            {blocked.map((person, index) => (
              <View
                key={person.id}
                className={cn(
                  "min-h-row flex-row items-center gap-space-xs py-space-xs",
                  index > 0 && "border-t border-border",
                )}
              >
                <View className="size-9 items-center justify-center rounded-full bg-secondary">
                  <FriendInitials name={person.name} />
                </View>
                <Text className="flex-1 type-row-title text-foreground">{person.name}</Text>
                <Button
                  variant="link"
                  className="min-h-touch"
                  disabled={busy}
                  title={messages.unblock}
                  accessibilityLabel={messages.unblock + " · " + person.name}
                  onPress={() => void save(person.id, false)}
                />
              </View>
            ))}
          </Card>
        </>
      )}
    </View>
  );
}
