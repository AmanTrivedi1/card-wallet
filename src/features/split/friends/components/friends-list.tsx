import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { FriendRow } from "./friend-row";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FriendInitials } from "./friend-initials";
import { FieldLabel } from "@/components/ui/field-label";
import { ActivityIndicator, Text, View } from "react-native";
import type { Breakdown } from "@/features/split/balances/utils/balances";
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
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {failed && <Notice message={messages.failed} />}
      {query.data && !friends.length && !blocked.length ? empty : null}
      {active.length > 0 && (
        <>
          <FieldLabel label={messages.friends} />
          <View className="overflow-hidden rounded-xl border border-border bg-card px-space-sm">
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
          <View className="overflow-hidden rounded-xl border border-border bg-card px-space-sm">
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
                <Text className="flex-1 font-body-semibold text-md text-foreground">
                  {person.name}
                </Text>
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
          </View>
        </>
      )}
    </View>
  );
}
