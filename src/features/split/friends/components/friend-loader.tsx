import type { ReactElement, ReactNode } from "react";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useConnections } from "@/features/split/invitations/hooks/use-invitations";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type FriendView = { id: string; name: string; ledgerId: string; isBlocked: boolean };
export type FriendLoaderProps = {
  friendId: string;
  /** Matches the screen that is about to appear. Leave it out for a short check before an action. */
  skeleton?: ReactElement;
  children: (friend: FriendView) => ReactNode;
};
export function FriendLoader({ friendId, skeleton, children }: FriendLoaderProps) {
  useSensitiveScreen();
  const { data, isPending, isError, isFetching, refetch } = useConnections();
  const friend = data?.friends.find((person) => person.id === friendId);
  if (isPending) return skeleton ?? <StatusScreen loading message={messages.loading} />;
  if (!friend)
    return (
      <StatusScreen
        message={isError ? messages.friendError : messages.friendUnavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
        onRetry={isError ? () => void refetch() : undefined}
        isRetrying={isFetching}
      />
    );
  return children({
    id: friend.id,
    name: friend.name,
    ledgerId: friend.ledger_id,
    isBlocked: friend.isBlocked,
  });
}
