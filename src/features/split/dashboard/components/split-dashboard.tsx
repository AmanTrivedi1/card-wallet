import { useState } from "react";
import { router } from "expo-router";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Pressable, Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { TAB_BAR_HEIGHT } from "@/components/ui/tab-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { GroupList } from "@/features/split/groups/components/group-list";
import { SEARCH_MESSAGES } from "@/features/split/search/search.messages";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { FriendsList } from "@/features/split/friends/components/friends-list";
import { OpenInvite } from "@/features/split/invitations/components/open-invite";
import { GroupActivity } from "@/features/split/groups/components/group-activity";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { InviteButton } from "@/features/split/invitations/components/invite-button";
import { BalanceSummary } from "@/features/split/balances/components/balance-summary";
import { History, Link2, Plus, Search, UserPlus, UsersRound } from "lucide-react-native";
import { InvitationList } from "@/features/split/invitations/components/invitation-list";
import { SPLIT_DASHBOARD_MESSAGES as messages } from "@/features/split/dashboard/dashboard.messages";

const segments = [
  { value: "groups", label: messages.groups.label },
  { value: "friends", label: messages.friends.label },
  { value: "activity", label: messages.activity.label },
] as const;

type Segment = (typeof segments)[number]["value"];

const ICONS = { groups: UsersRound, friends: UserPlus, activity: History };
const FLOATING_BUTTON_CLASS = "h-touch px-space-lg shadow-md";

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
    <View className="items-center py-space-3xl">
      <View className="size-28 items-center justify-center rounded-full border border-accent/20">
        <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
          <Icon color={colors.accent} size={32} strokeWidth={1.8} />
        </View>
      </View>
      <Text className="mt-space-lg text-center font-display text-display-sm tracking-display text-foreground">
        {empty.title}
        <AccentText>{empty.accent}</AccentText>
      </Text>
      <Text className="mt-space-xs max-w-xs text-center font-body text-sm text-muted-foreground">
        {empty.description}
      </Text>
    </View>
  );
  return (
    <>
      <Screen
        contentClassName={
          hasFloatingAction ? "pt-space-xl pb-tab-bar-action" : "pt-space-xl pb-tab-bar"
        }
      >
        <View className="flex-row items-center justify-between gap-space-xs">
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
            className="size-touch items-center justify-center rounded-full border border-border-strong bg-card active:opacity-70"
            onPress={() => router.navigate("/split/search")}
          >
            <Search color={colors.accent} size={22} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={INVITE_MESSAGES.paste}
            className="size-touch items-center justify-center rounded-full border border-border-strong bg-card active:opacity-70"
            onPress={() => setInviteOpen(true)}
          >
            <Link2 color={colors.accent} size={24} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={EXPENSE_MESSAGES.add}
            className="size-touch items-center justify-center rounded-full bg-primary active:opacity-70"
            onPress={() => router.navigate("/split/expenses/choose")}
          >
            <Plus color={colors.primaryForeground} size={24} />
          </Pressable>
        </View>
        <BalanceSummary />
        <SegmentedControl<Segment>
          className="mt-space-lg"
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
          pointerEvents="box-none"
          className="absolute pr-space-md pb-space-md"
          style={{ bottom: TAB_BAR_HEIGHT + insets.bottom, right: insets.right }}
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
