import { Text } from "react-native";
import { getInitials } from "@/utils/format";

export type FriendInitialsProps = { name: string };

export function FriendInitials({ name }: FriendInitialsProps) {
  return <Text className="font-body-semibold text-xs text-accent">{getInitials(name)}</Text>;
}
