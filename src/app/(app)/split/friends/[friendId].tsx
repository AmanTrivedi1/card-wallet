import { useLocalSearchParams } from "expo-router";
import { FriendLedger } from "@/features/split/friends/components/friend-ledger";
export default function FriendScreen() {
  const { friendId } = useLocalSearchParams<{ friendId: string }>();
  return <FriendLedger friendId={friendId} />;
}
