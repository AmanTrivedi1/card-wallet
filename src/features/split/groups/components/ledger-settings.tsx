import { router } from "expo-router";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { SettingsRow } from "@/components/ui/settings-row";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { MemberList } from "@/features/split/invitations/components/member-list";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";

export type LedgerSettingsProps = {
  group: Group;
  membersOnly: boolean;
  onClose: () => void;
  onInvite: () => void;
};
export function LedgerSettings({ group, membersOnly, onClose, onInvite }: LedgerSettingsProps) {
  const { height } = useWindowDimensions();
  const members = useMembers(group.id);
  const params = { groupId: group.id };
  const canLeave = (members.data?.length ?? 0) > 1;
  function open(pathname: `/split/groups/${"edit" | "leave" | "delete"}/[groupId]`) {
    onClose();
    router.navigate({ pathname, params });
  }
  function openMember(memberId: string) {
    onClose();
    router.navigate({
      pathname: "/split/groups/member/[memberId]",
      params: { ...params, memberId },
    });
  }
  function defaults() {
    onClose();
    router.navigate({
      pathname: "/split/expenses/new",
      params: { ...params, defaults: "1" },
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
            <View className="rounded-xl border border-border">
              <SettingsRow
                label={messages.editGroup}
                onPress={() => open("/split/groups/edit/[groupId]")}
              />
              <SettingsRow label={EXPENSE_MESSAGES.defaultAction} onPress={defaults} hasDivider />
              <SettingsRow label={INVITE_MESSAGES.invite} onPress={onInvite} hasDivider />
              {canLeave && (
                <SettingsRow
                  label={messages.leave}
                  onPress={() => open("/split/groups/leave/[groupId]")}
                  hasDivider
                />
              )}
              <SettingsRow
                label={messages.delete}
                onPress={() => open("/split/groups/delete/[groupId]")}
                hasDivider
              />
            </View>
          </>
        )}
        <MemberList groupId={group.id} onSelect={openMember} />
      </ScrollView>
    </BottomSheet>
  );
}
