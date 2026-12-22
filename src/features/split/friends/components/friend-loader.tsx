import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useConnections } from "@/features/split/invitations/hooks/use-invitations";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

export type FriendView = { id: string; name: string; ledgerId: string; isBlocked: boolean };
export type FriendLoaderProps = {
  friendId: string;
  children: (friend: FriendView) => ReactNode;
};
export function FriendLoader({ friendId, children }: FriendLoaderProps) {
  useSensitiveScreen();
  const { data, isPending, isError, isFetching, refetch } = useConnections();
  const friend = data?.friends.find((person) => person.id === friendId);
  if (isPending) return <StatusScreen loading message={messages.loading} />;
  if (!friend)
    return (
      <StatusScreen
        message={isError ? messages.friendError : messages.friendUnavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      >
        {isError && (
          <Button title={messages.retry} loading={isFetching} onPress={() => void refetch()} />
        )}
      </StatusScreen>
    );
  return children({
    id: friend.id,
    name: friend.name,
    ledgerId: friend.ledger_id,
    isBlocked: !!data?.blocked.some((person) => person.id === friendId),
  });
}
