import { useLocalSearchParams } from "expo-router";
import { FriendLedger } from "@/features/split/friends/components/friend-ledger";
import { FriendLoader } from "@/features/split/friends/components/friend-loader";
import { LedgerSkeleton } from "@/features/split/groups/components/ledger-skeleton";

export default function FriendScreen() {
  const { friendId } = useLocalSearchParams<{ friendId: string }>();
  return (
    <FriendLoader friendId={friendId} skeleton={<LedgerSkeleton kind="friend" />}>
      {(friend) => <FriendLedger friend={friend} />}
    </FriendLoader>
  );
}
