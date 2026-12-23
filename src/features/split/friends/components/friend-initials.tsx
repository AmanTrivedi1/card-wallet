import { Text } from "react-native";
import { getInitials } from "@/utils/format";

export type FriendInitialsProps = { name: string };

export function FriendInitials({ name }: FriendInitialsProps) {
  return <Text className="type-small-strong text-accent">{getInitials(name)}</Text>;
}
