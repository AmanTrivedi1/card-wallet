import { ChevronRight, Settings, Users } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { BackButton } from "@/components/ui/back-button";
import { TRIP_ART } from "@/features/split/groups/assets/trip-art";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { formatTripRange } from "@/features/split/groups/utils/trip-date";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { useTheme } from "@/theme/use-theme";

export type LedgerHeaderProps = {
  group: Group;
  count?: number;
  onMembers: () => void;
  onSettings: () => void;
};
export function LedgerHeader({ group, count, onMembers, onSettings }: LedgerHeaderProps) {
  const { colors } = useTheme();
  const trip = group.type === "trip";
  const ink = trip ? "white" : colors.foreground;
  const dates = formatTripRange(group.start, group.end);
  const members =
    count === undefined
      ? INVITE_MESSAGES.members
      : count + " " + (count === 1 ? messages.member : messages.members);
  return (
    <View className="min-h-40 justify-between overflow-hidden bg-card px-4 pt-1 pb-3">
      {trip && (
        <View className="absolute inset-0" pointerEvents="none">
          <SvgXml xml={TRIP_ART} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
          <View className="absolute inset-0 bg-black/20" />
        </View>
      )}
      <View className="-mx-2 flex-row justify-between">
        <BackButton fallback="/split" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={messages.settings}
          className="size-12 items-center justify-center active:opacity-70"
          onPress={onSettings}
        >
          <Settings color={ink} size={23} />
        </Pressable>
      </View>
      <View>
        <Text
          accessibilityRole="header"
          className="font-display text-display-md"
          style={{ color: ink }}
        >
          {group.name}
        </Text>
        <View className="flex-row flex-wrap items-center gap-x-2">
          <Pressable
            accessibilityRole="button"
            className="min-h-10 flex-row items-center gap-1 active:opacity-70"
            hitSlop={4}
            onPress={onMembers}
          >
            <Users color={ink} size={16} />
            <Text className="font-body-semibold text-sm" style={{ color: ink }}>
              {members}
            </Text>
            <ChevronRight color={ink} size={14} />
          </Pressable>
          <Text className="font-body text-sm" style={{ color: ink }}>
            · {dates || messages.types[group.type]} · INR
          </Text>
        </View>
      </View>
    </View>
  );
}
