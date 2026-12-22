import { useLocalSearchParams } from "expo-router";
import { FriendLedger } from "@/features/split/friends/components/friend-ledger";
import { FriendLoader } from "@/features/split/friends/components/friend-loader";

export default function FriendScreen() {
  const { friendId } = useLocalSearchParams<{ friendId: string }>();
  return (
    <FriendLoader friendId={friendId}>{(friend) => <FriendLedger friend={friend} />}</FriendLoader>
  );
}
