import { Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { TRIP_ART } from "@/features/split/groups/assets/trip-art";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { GroupType } from "@/features/split/groups/groups.schemas";
import { useTheme } from "@/theme/use-theme";

export type GroupCoverProps = { type: GroupType; name: string };

export function GroupCover({ type, name }: GroupCoverProps) {
  const { colors } = useTheme();
  const Icon = GROUP_ICONS[type];
  const label = GROUP_MESSAGES.types[type];
  if (type !== "trip") {
    return (
      <View className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4">
        <Icon size={24} color={colors.accent} />
        <View className="flex-1">
          <Text className="font-body-semibold text-md text-foreground">{name || label}</Text>
          <Text className="font-body text-sm text-muted-foreground">
            {name ? label : GROUP_MESSAGES.type}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View className="min-h-36 justify-end overflow-hidden rounded-xl bg-card">
      <View className="absolute inset-0" pointerEvents="none">
        <SvgXml xml={TRIP_ART} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
      </View>
      <Text className="bg-black/50 px-4 py-3 font-display text-display-sm text-white">
        {name || label}
      </Text>
    </View>
  );
}
