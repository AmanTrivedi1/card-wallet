import { router } from "expo-router";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { SettingsRow } from "@/components/ui/settings-row";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { MemberList } from "@/features/split/invitations/components/member-list";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export type LedgerSettingsProps = {
  group: Group;
  membersOnly: boolean;
  onClose: () => void;
  onInvite: () => void;
};
export function LedgerSettings({ group, membersOnly, onClose, onInvite }: LedgerSettingsProps) {
  const { height } = useWindowDimensions();
  const user = useSplitUser();
  const owner = group.creatorId === user?.id;
  function edit() {
    onClose();
    router.navigate({ pathname: "/split/groups/edit/[groupId]", params: { groupId: group.id } });
  }
  function defaults() {
    onClose();
    router.navigate({
      pathname: "/split/expenses/new",
      params: { groupId: group.id, defaults: "1" },
    });
  }
  return (
    <BottomSheet isOpen onClose={onClose}>
      <ScrollView style={{ maxHeight: height * 0.72 }} contentContainerClassName="gap-4">
        {!membersOnly && (
          <>
            <Text
              accessibilityRole="header"
              className="font-display text-display-sm text-foreground"
            >
              {messages.settings}
            </Text>
            <Text className="font-body text-sm text-muted-foreground">
              {messages.types[group.type]} · {messages.rupee}
            </Text>
            {group.start && group.end ? (
              <Text className="font-body text-foreground">
                {group.start} – {group.end}
              </Text>
            ) : null}
            {!group.creatorId && (
              <Text className="font-body text-muted-foreground">{INVITE_MESSAGES.noOwner}</Text>
            )}
            {owner && (
              <View className="rounded-xl border border-border">
                <SettingsRow label={messages.editGroup} onPress={edit} />
                <SettingsRow label={EXPENSE_MESSAGES.defaultAction} onPress={defaults} hasDivider />
                <SettingsRow label={INVITE_MESSAGES.invite} onPress={onInvite} hasDivider />
              </View>
            )}
          </>
        )}
        <MemberList groupId={group.id} />
      </ScrollView>
    </BottomSheet>
  );
}
