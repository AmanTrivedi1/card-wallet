import { useLocalSearchParams } from "expo-router";
import { FriendBalances } from "@/features/split/friends/components/friend-balances";
import { FriendLoader } from "@/features/split/friends/components/friend-loader";

export default function FriendBalancesScreen() {
  const { friendId } = useLocalSearchParams<{ friendId: string }>();
  return (
    <FriendLoader friendId={friendId}>
      {(friend) => <FriendBalances friend={friend} />}
    </FriendLoader>
  );
}
