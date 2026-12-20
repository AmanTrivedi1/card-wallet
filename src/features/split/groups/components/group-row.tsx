import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useTheme } from "@/theme/use-theme";

export type GroupRowProps = { group: Group };

export function GroupRow({ group }: GroupRowProps) {
  const { colors } = useTheme();
  const Icon = GROUP_ICONS[group.type];
  return (
    <Pressable
      accessibilityRole="button"
      className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:opacity-70"
      onPress={() =>
        router.push({ pathname: "/split/groups/[groupId]", params: { groupId: group.id } })
      }
    >
      <View className="size-10 items-center justify-center rounded-lg bg-secondary">
        <Icon color={colors.accent} size={20} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={2} className="font-body-semibold text-md text-foreground">
          {group.name}
        </Text>
        <Text className="font-body text-sm text-muted-foreground">
          {messages.types[group.type]} · {messages.rupee}
        </Text>
      </View>
      <ChevronRight color={colors.mutedForeground} size={18} />
    </Pressable>
  );
}
