import { useLocalSearchParams } from "expo-router";
import { FriendLoader } from "@/features/split/friends/components/friend-loader";
import { FriendBalances } from "@/features/split/friends/components/friend-balances";

export default function FriendBalancesScreen() {
  const { friendId } = useLocalSearchParams<{ friendId: string }>();
  return (
    <FriendLoader friendId={friendId}>
      {(friend) => <FriendBalances friend={friend} />}
    </FriendLoader>
  );
}
