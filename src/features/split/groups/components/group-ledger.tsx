import { router } from "expo-router";
import { Pencil, Plus } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { GroupBalanceLink } from "@/features/split/balances/components/group-balance-link";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { InviteButton } from "@/features/split/invitations/components/invite-button";
import { MemberList } from "@/features/split/invitations/components/member-list";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GroupActivity } from "./group-activity";
import { GroupCover } from "./group-cover";

export type GroupLedgerProps = { group: Group };

export function GroupLedger({ group }: GroupLedgerProps) {
  const user = useSplitUser();
  const isOwner = group.creatorId === user?.id;
  return (
    <Screen contentClassName="gap-5">
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/split" />
        <Text
          accessibilityRole="header"
          className="flex-1 font-display text-display-sm tracking-display text-foreground"
        >
          {messages.ledgerTitle}
          <Text className="font-display-italic text-accent">{messages.ledgerAccent}</Text>
        </Text>
      </View>
      <GroupCover name={group.name} type={group.type} />
      <GroupBalanceLink groupId={group.id} />
      {group.creatorId && (
        <Button
          title={EXPENSE_MESSAGES.add}
          icon={Plus}
          onPress={() =>
            router.navigate({ pathname: "/split/expenses/new", params: { groupId: group.id } })
          }
        />
      )}
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <Text className="font-body text-sm text-muted-foreground">
          {messages.types[group.type]} · {messages.rupee}
        </Text>
        {group.start && group.end ? (
          <Text className="font-body text-sm text-foreground">
            {group.start} – {group.end}
          </Text>
        ) : null}
        {isOwner && (
          <Button
            title={messages.editGroup}
            variant="secondary"
            icon={Pencil}
            onPress={() =>
              router.navigate({
                pathname: "/split/groups/edit/[groupId]",
                params: { groupId: group.id },
              })
            }
          />
        )}
        {!group.creatorId && (
          <Text className="font-body text-sm text-muted-foreground">{INVITE_MESSAGES.noOwner}</Text>
        )}
      </View>
      {isOwner && (
        <Button
          title={EXPENSE_MESSAGES.defaultAction}
          variant="secondary"
          onPress={() =>
            router.navigate({
              pathname: "/split/expenses/new",
              params: { groupId: group.id, defaults: "1" },
            })
          }
        />
      )}
      {isOwner && <InviteButton groupId={group.id} />}
      <MemberList groupId={group.id} />

      <GroupActivity groupId={group.id} />
    </Screen>
  );
}
