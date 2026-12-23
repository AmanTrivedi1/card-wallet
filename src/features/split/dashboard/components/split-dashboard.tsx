import { useState } from "react";
import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Pressable, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { TAB_BAR_HEIGHT } from "@/components/ui/tab-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Link2, Plus, Search } from "lucide-react-native";
import { ScreenHeader } from "@/components/ui/screen-header";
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
import { InvitationList } from "@/features/split/invitations/components/invitation-list";
import { SPLIT_DASHBOARD_MESSAGES as messages } from "@/features/split/dashboard/dashboard.messages";
import {
  useIsSegmentEmpty,
  type Segment,
} from "@/features/split/dashboard/hooks/use-is-segment-empty";
import {
  friendIllustration,
  peopleIllustration,
  timelineIllustration,
} from "@/components/ui/illustrations";

const segments = [
  { value: "groups", label: messages.groups.label },
  { value: "friends", label: messages.friends.label },
  { value: "activity", label: messages.activity.label },
] as const;

const ILLUSTRATIONS = {
  groups: peopleIllustration,
  friends: friendIllustration,
  activity: timelineIllustration,
};
const FLOATING_BUTTON_CLASS = "h-touch px-space-lg shadow-md";

export function SplitDashboard() {
  const [segment, setSegment] = useState<Segment>("groups");
  const [inviteOpen, setInviteOpen] = useState(false);
  const balances = useBalances();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const empty = messages[segment];
  const isEmpty = useIsSegmentEmpty(segment);
  const hasFloatingAction = segment !== "activity" && !isEmpty;
  const createGroup = () => router.navigate("/split/groups/new");

  const emptyState = (
    <EmptyState
      illustration={ILLUSTRATIONS[segment]}
      title={empty.title}
      accent={empty.accent}
      description={empty.description}
    >
      {segment === "groups" ? (
        <Button icon={Plus} title={GROUP_MESSAGES.create} onPress={createGroup} />
      ) : segment === "friends" ? (
        <InviteButton />
      ) : null}
    </EmptyState>
  );
  return (
    <>
      <Screen contentClassName={hasFloatingAction ? "pb-tab-bar-action" : "pb-tab-bar"}>
        <ScreenHeader
          title={messages.title}
          accent={messages.titleAccent}
          action={
            <View className="flex-row gap-space-xs">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={SEARCH_MESSAGES.open}
                className="size-touch items-center justify-center rounded-full border border-border-strong bg-card active:opacity-70"
                onPress={() => router.navigate("/split/search")}
              >
                <Search color={colors.accent} size={ICON_SIZE.xl} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={INVITE_MESSAGES.paste}
                className="size-touch items-center justify-center rounded-full border border-border-strong bg-card active:opacity-70"
                onPress={() => setInviteOpen(true)}
              >
                <Link2 color={colors.accent} size={ICON_SIZE.xxl} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={EXPENSE_MESSAGES.add}
                className="size-touch items-center justify-center rounded-full bg-primary active:opacity-70"
                onPress={() => router.navigate("/split/expenses/choose")}
              >
                <Plus color={colors.primaryForeground} size={ICON_SIZE.xxl} />
              </Pressable>
            </View>
          }
        />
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
              onPress={createGroup}
            />
          )}
        </View>
      )}
    </>
  );
}
