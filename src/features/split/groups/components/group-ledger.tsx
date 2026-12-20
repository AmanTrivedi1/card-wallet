import { router } from "expo-router";
import { Pencil } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Screen } from "@/components/ui/screen";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { GroupActivity } from "./group-activity";
import { GroupCover } from "./group-cover";

export type GroupLedgerProps = { group: Group };

export function GroupLedger({ group }: GroupLedgerProps) {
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
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <FieldLabel label={messages.owner} />
        <Text className="font-body-semibold text-md text-foreground">{messages.you}</Text>
        <Text className="font-body text-sm text-muted-foreground">
          {messages.types[group.type]} · {messages.rupee}
        </Text>
        {group.start && group.end ? (
          <Text className="font-body text-sm text-foreground">
            {group.start} – {group.end}
          </Text>
        ) : null}
        <Button
          title={messages.editGroup}
          variant="secondary"
          icon={Pencil}
          onPress={() =>
            router.push({ pathname: "/split/groups/edit/[groupId]", params: { groupId: group.id } })
          }
        />
      </View>
      <Text className="text-center font-body text-sm text-muted-foreground">
        {messages.emptyHistory}
      </Text>
      <GroupActivity groupId={group.id} />
    </Screen>
  );
}
