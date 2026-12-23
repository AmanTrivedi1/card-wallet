import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";
import { LedgerCover } from "@/features/split/shared/ledger-cover";
import { ChevronRight, Settings, Users } from "lucide-react-native";
import type { Group } from "@/features/split/groups/groups.schemas";
import { GROUP_ART } from "@/features/split/groups/groups.constants";
import { formatTripRange } from "@/features/split/groups/utils/trip-date";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type LedgerHeaderProps = {
  group: Group;
  count?: number;
  onMembers: () => void;
  onSettings: () => void;
};
export function LedgerHeader({ group, count, onMembers, onSettings }: LedgerHeaderProps) {
  const { colors } = useTheme();
  const dates = formatTripRange(group.start, group.end);
  const members =
    count === undefined
      ? INVITE_MESSAGES.members
      : count + " " + (count === 1 ? messages.member : messages.members);
  return (
    <LedgerCover
      title={group.name}
      art={GROUP_ART[group.type]}
      titleClassName="max-w-3/5"
      action={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={messages.settings}
          className="size-touch items-center justify-center active:opacity-70"
          onPress={onSettings}
        >
          <Settings color={colors.onArtwork} size={ICON_SIZE.xxl} />
        </Pressable>
      }
    >
      <View className="max-w-3/5 flex-row flex-wrap items-center gap-x-space-xs">
        <Pressable
          accessibilityRole="button"
          className="min-h-10 flex-row items-center gap-space-2xs active:opacity-70"
          hitSlop={4}
          onPress={onMembers}
        >
          <Users color={colors.onArtwork} size={ICON_SIZE.sm} />
          <Text className="type-strong text-on-artwork">{members}</Text>
          <ChevronRight color={colors.onArtwork} size={ICON_SIZE.xs} />
        </Pressable>
        <Text className="type-description text-on-artwork">
          · {dates || messages.types[group.type]}
        </Text>
      </View>
    </LedgerCover>
  );
}
