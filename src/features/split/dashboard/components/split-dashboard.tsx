import { router } from "expo-router";
import { History, Link2, Plus, Search, UserPlus, UsersRound } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AccentText } from "@/components/ui/accent-text";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TAB_BAR_HEIGHT } from "@/components/ui/tab-bar";
import { BalanceSummary } from "@/features/split/balances/components/balance-summary";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { SPLIT_DASHBOARD_MESSAGES as messages } from "@/features/split/dashboard/dashboard.messages";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { FriendsList } from "@/features/split/friends/components/friends-list";
import { GroupActivity } from "@/features/split/groups/components/group-activity";
import { GroupList } from "@/features/split/groups/components/group-list";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { InvitationList } from "@/features/split/invitations/components/invitation-list";
import { InviteButton } from "@/features/split/invitations/components/invite-button";
import { OpenInvite } from "@/features/split/invitations/components/open-invite";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { SEARCH_MESSAGES } from "@/features/split/search/search.messages";
import { useTheme } from "@/theme/use-theme";

const segments = [
  { value: "groups", label: messages.groups.label },
  { value: "friends", label: messages.friends.label },
  { value: "activity", label: messages.activity.label },
] as const;

type Segment = (typeof segments)[number]["value"];

const ICONS = { groups: UsersRound, friends: UserPlus, activity: History };
const FLOATING_BUTTON_CLASS = "h-12 px-5 shadow-md";

export function SplitDashboard() {
  const [segment, setSegment] = useState<Segment>("groups");
  const [inviteOpen, setInviteOpen] = useState(false);
  const balances = useBalances();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const Icon = ICONS[segment];
  const empty = messages[segment];
  const hasFloatingAction = segment !== "activity";

  const emptyState = (
    <View className="items-center py-8">
      <View className="size-28 items-center justify-center rounded-full border border-accent/20">
        <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
          <Icon color={colors.accent} size={32} strokeWidth={1.8} />
        </View>
      </View>
      <Text className="mt-5 text-center font-display text-display-sm tracking-display text-foreground">
        {empty.title}
        <AccentText>{empty.accent}</AccentText>
      </Text>
      <Text className="mt-2 max-w-xs text-center font-body text-sm text-muted-foreground">
        {empty.description}
      </Text>
    </View>
  );
  return (
    <>
      <Screen contentClassName={hasFloatingAction ? "pt-6 pb-40" : "pt-6 pb-32"}>
        <View className="flex-row items-center justify-between gap-2">
          <Text
            accessibilityRole="header"
            className="flex-1 font-display text-display-md tracking-display text-foreground"
          >
            {messages.title}
            <AccentText>{messages.titleAccent}</AccentText>
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={SEARCH_MESSAGES.open}
            className="size-12 items-center justify-center rounded-full border border-border-strong bg-card active:opacity-70"
            onPress={() => router.navigate("/split/search")}
          >
            <Search color={colors.accent} size={22} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={INVITE_MESSAGES.paste}
            className="size-12 items-center justify-center rounded-full border border-border-strong bg-card active:opacity-70"
            onPress={() => setInviteOpen(true)}
          >
            <Link2 color={colors.accent} size={24} />
          </Pressable>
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

        {segment === "activity" ? (
          <GroupActivity empty={emptyState} />
        ) : (
          <InvitationList groups={segment === "groups"}>
            {segment === "groups" ? (
              <GroupList empty={emptyState} balances={balances.data?.groups} />
            ) : (
              <FriendsList empty={emptyState} balances={balances.data?.friends} />
            )}
          </InvitationList>
        )}
      </Screen>
      {inviteOpen && <OpenInvite onClose={() => setInviteOpen(false)} />}
      {hasFloatingAction && (
        <View
          className="absolute"
          style={{ bottom: TAB_BAR_HEIGHT + insets.bottom + 16, right: insets.right + 16 }}
        >
          {segment === "friends" ? (
            <InviteButton className={FLOATING_BUTTON_CLASS} />
          ) : (
            <Button
              className={FLOATING_BUTTON_CLASS}
              icon={Plus}
              title={GROUP_MESSAGES.create}
              onPress={() => router.navigate("/split/groups/new")}
            />
          )}
        </View>
      )}
    </>
  );
}
