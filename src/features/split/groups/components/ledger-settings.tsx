import { router } from "expo-router";
import { Notice } from "@/components/ui/notice";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { SettingsRow } from "@/components/ui/settings-row";
import type { Group } from "@/features/split/groups/groups.schemas";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { MemberList } from "@/features/split/invitations/components/member-list";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useGroupMute } from "@/features/split/notifications/hooks/use-push-settings";
import { NOTIFICATION_MESSAGES } from "@/features/split/notifications/notifications.messages";

export type LedgerSettingsProps = {
  group: Group;
  membersOnly: boolean;
  onClose: () => void;
  onInvite: () => void;
};
export function LedgerSettings({ group, membersOnly, onClose, onInvite }: LedgerSettingsProps) {
  const { height } = useWindowDimensions();
  const members = useMembers(group.id);
  const mute = useGroupMute(group.id);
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
      <ScrollView style={{ maxHeight: height * 0.72 }} contentContainerClassName="gap-space-md">
        {!membersOnly && (
          <>
            <Text accessibilityRole="header" className="type-title text-foreground">
              {messages.settings}
            </Text>
            <Text className="type-description text-muted-foreground">
              {messages.types[group.type]}
            </Text>
            {group.start && group.end ? (
              <Text className="type-description text-foreground">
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
              <SettingsRow
                label={NOTIFICATION_MESSAGES.mute}
                description={NOTIFICATION_MESSAGES.muteHint}
                isOn={mute.value ?? false}
                disabled={mute.value === undefined || mute.isSaving}
                onPress={() => mute.save(!mute.value)}
                hasDivider
              />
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
            {mute.hasFailed ? <Notice message={NOTIFICATION_MESSAGES.saveFailed} /> : null}
          </>
        )}
        <MemberList groupId={group.id} onSelect={openMember} />
      </ScrollView>
    </BottomSheet>
  );
}
