import { router } from "expo-router";
import { History, LockKeyhole, Plus, UserPlus, UsersRound } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { BalanceSummary } from "@/features/split/balances/components/balance-summary";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { SPLIT_DASHBOARD_MESSAGES as messages } from "@/features/split/dashboard/dashboard.messages";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { FriendsList } from "@/features/split/friends/components/friends-list";
import { GroupActivity } from "@/features/split/groups/components/group-activity";
import { GroupList } from "@/features/split/groups/components/group-list";
import { InvitationList } from "@/features/split/invitations/components/invitation-list";
import { useTheme } from "@/theme/use-theme";

const segments = [
  { value: "groups", label: messages.groups.label },
  { value: "friends", label: messages.friends.label },
  { value: "activity", label: messages.activity.label },
] as const;

type Segment = (typeof segments)[number]["value"];

const ICONS = { groups: UsersRound, friends: UserPlus, activity: History };

export function SplitDashboard() {
  const [segment, setSegment] = useState<Segment>("groups");
  const balances = useBalances();
  const { colors } = useTheme();
  const Icon = ICONS[segment];
  const empty = messages[segment];

  const emptyState = (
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
  );
  return (
    <Screen contentClassName="pt-6 pb-32">
      <View className="flex-row items-center justify-between">
        <Text
          accessibilityRole="header"
          className="flex-1 font-display text-display-md tracking-display text-foreground"
        >
          {messages.title}
          <Text className="font-display-italic text-accent">{messages.titleAccent}</Text>
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={EXPENSE_MESSAGES.add}
          className="size-12 items-center justify-center rounded-full bg-primary active:opacity-70"
          onPress={() => router.navigate("/split/expenses/choose")}
        >
          <Plus color={colors.primaryForeground} size={24} />
        </Pressable>
      </View>
      <BalanceSummary query={balances} />
      <SegmentedControl<Segment>
        className="mt-5"
        segments={segments}
        value={segment}
        onChange={setSegment}
      />

      {segment === "groups" && <GroupList empty={emptyState} balances={balances.data?.groups} />}
      {segment === "activity" && <GroupActivity empty={emptyState} />}
      {segment === "friends" && (
        <FriendsList empty={emptyState} balances={balances.data?.friends} />
      )}
      {segment !== "activity" && <InvitationList groups={segment === "groups"} />}
      <View className="mt-4 flex-row items-center gap-3 rounded-lg bg-accent/10 p-4">
        <LockKeyhole color={colors.accent} size={16} />
        <Text className="flex-1 font-body text-sm text-foreground">{messages.privacy}</Text>
      </View>
    </Screen>
  );
}
