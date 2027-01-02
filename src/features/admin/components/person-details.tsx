import { Text, View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatDateTime } from "@/utils/date";
import { PersonActionSheet } from "./person-action-sheet";
import { SettingsRow } from "@/components/ui/settings-row";
import type { AdminPerson } from "@/features/admin/admin.schemas";
import { Check, Lock, LogOut, Trash2 } from "lucide-react-native";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";
import { usePersonActions } from "@/features/admin/hooks/use-person-actions";

export type PersonDetailsProps = { person: AdminPerson };

export function PersonDetails({ person }: PersonDetailsProps) {
  const { colors } = useTheme();
  const actions = usePersonActions(person);
  const { isBlocked, lastSeenAt } = person;
  const StatusIcon = isBlocked ? Lock : Check;
  return (
    <View className="gap-space-md">
      <Card variant="flush">
        <SettingsRow label={messages.version} value={person.version ?? messages.never} />
        <SettingsRow
          hasDivider
          label={messages.joined}
          value={formatDateTime(new Date(person.joinedAt))}
        />
        <SettingsRow
          hasDivider
          label={messages.lastOpened}
          value={lastSeenAt ? formatDateTime(new Date(lastSeenAt)) : messages.never}
        />
        {person.isAdmin ? null : (
          <SettingsRow
            hasDivider
            tone="destructive"
            label={messages.deleteRow}
            action={<Trash2 color={colors.destructive} size={ICON_SIZE.lg} />}
            onPress={() => actions.ask("deleted")}
          />
        )}
      </Card>
      {person.isAdmin ? null : (
        <>
          <Card variant="flush">
            <SettingsRow
              picture={
                <View className="size-touch items-center justify-center rounded-md bg-raised">
                  <StatusIcon
                    color={isBlocked ? colors.warning : colors.success}
                    size={ICON_SIZE.xl}
                  />
                </View>
              }
              tone={isBlocked ? "warning" : undefined}
              label={isBlocked ? messages.blocked : messages.canUse}
              description={isBlocked ? messages.turnOn : messages.turnOff}
              isOn={!isBlocked}
              onPress={() => actions.ask(isBlocked ? "unblocked" : "blocked")}
            />
          </Card>
          <Card variant="flush">
            <SettingsRow
              picture={
                <View className="size-touch items-center justify-center rounded-md bg-raised">
                  <LogOut color={colors.foreground} size={ICON_SIZE.xl} />
                </View>
              }
              label={messages.logOutRow}
              description={messages.logOutRowHint}
              onPress={() => actions.ask("logged_out")}
            />
          </Card>
        </>
      )}
      {person.hasNotifications || isBlocked ? null : (
        <Text className="text-center type-description text-muted-foreground">
          {messages.cannotReceive}
        </Text>
      )}
      <PersonActionSheet name={person.name} actions={actions} />
    </View>
  );
}
