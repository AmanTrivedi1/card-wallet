import { History, Link2, LockKeyhole, UserPlus, UsersRound } from "lucide-react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SPLIT_DASHBOARD_MESSAGES as messages } from "@/features/split/dashboard/dashboard.messages";
import { useTheme } from "@/theme/use-theme";

const segments = [
  { value: "groups", label: messages.groups.label },
  { value: "friends", label: messages.friends.label },
  { value: "activity", label: messages.activity.label },
] as const;

type Segment = (typeof segments)[number]["value"];

const icons = { groups: UsersRound, friends: UserPlus, activity: History };
const upcoming = [
  { icon: UsersRound, ...messages.createGroup },
  { icon: UserPlus, ...messages.addFriend },
  { icon: Link2, ...messages.joinGroup },
];

export function SplitDashboard() {
  const [segment, setSegment] = useState<Segment>("groups");
  const { colors } = useTheme();
  const Icon = icons[segment];
  const empty = messages[segment];

  return (
    <Screen contentClassName="pt-6 pb-32">
      <Text
        accessibilityRole="header"
        className="font-display text-display-md tracking-display text-foreground"
      >
        {messages.title}
        <Text className="font-display-italic text-accent">{messages.titleAccent}</Text>
      </Text>
      <SegmentedControl<Segment>
        className="mt-5"
        segments={segments}
        value={segment}
        onChange={setSegment}
      />

      <View className="items-center py-8">
        <View className="size-28 items-center justify-center rounded-full border border-accent/20">
          <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
            <Icon color={colors.accent} size={32} strokeWidth={1.8} />
          </View>
        </View>
        <Text className="mt-5 text-center font-display text-display-sm tracking-display text-foreground">
          {empty.title}
          <Text className="font-display-italic text-accent">{empty.accent}</Text>
        </Text>
        <Text className="mt-2 max-w-xs text-center font-body text-sm text-muted-foreground">
          {empty.description}
        </Text>
      </View>

      {segment === "groups" && (
        <View>
          <FieldLabel label={messages.comingSoon} className="mb-3" />
          <View className="gap-4 rounded-xl border border-border bg-card p-4">
            {upcoming.map(({ icon: RowIcon, title, description }) => (
              <View key={title} className="flex-row items-center gap-3">
                <View className="size-10 items-center justify-center rounded-lg bg-secondary">
                  <RowIcon color={colors.accent} size={20} strokeWidth={1.8} />
                </View>
                <View className="flex-1">
                  <Text className="font-body-semibold text-md text-foreground">{title}</Text>
                  <Text className="font-body text-sm text-muted-foreground">{description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
      <View className="mt-4 flex-row items-center gap-3 rounded-lg bg-accent/10 p-4">
        <LockKeyhole color={colors.accent} size={16} />
        <Text className="flex-1 font-body text-sm text-foreground">{messages.privacy}</Text>
      </View>
    </Screen>
  );
}
