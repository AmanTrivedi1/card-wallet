import { Text, View } from "react-native";
import { GROUP_ART } from "@/features/split/groups/groups.constants";
import { CoverPicture } from "@/features/split/shared/cover-picture";
import type { GroupType } from "@/features/split/groups/groups.schemas";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";

export type GroupCoverProps = { type: GroupType; name: string };

export function GroupCover({ type, name }: GroupCoverProps) {
  return (
    <View className="min-h-36 justify-end overflow-hidden rounded-xl bg-card">
      <View className="absolute inset-0" pointerEvents="none">
        <CoverPicture art={GROUP_ART[type]} />
      </View>
      <Text className="bg-black/50 px-space-md py-space-sm font-display text-display-sm text-white">
        {name || GROUP_MESSAGES.types[type]}
      </Text>
    </View>
  );
}
