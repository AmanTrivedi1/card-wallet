import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsRow } from "@/components/ui/settings-row";
import type { AdminPerson } from "@/features/admin/admin.schemas";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

export type PersonDetailsProps = { person: AdminPerson | null; onMessage?: () => void };

export function PersonDetails({ person, onMessage }: PersonDetailsProps) {
  const rows = [
    [messages.email, person?.email],
    [messages.version, person?.version ?? messages.never],
    [messages.joined, person && formatDateTime(new Date(person.joinedAt))],
    [
      messages.lastOpened,
      person?.lastSeenAt ? formatDateTime(new Date(person.lastSeenAt)) : messages.never,
    ],
    [messages.notifications, person?.hasNotifications ? messages.on : messages.off],
  ] as const;
  return (
    <View className="gap-space-md">
      <Card variant="flush">
        {rows.map(([label, value], index) => (
          <SettingsRow
            key={label}
            hasDivider={index > 0}
            label={label}
            value={person ? (value ?? undefined) : undefined}
            action={person ? undefined : <Skeleton className="h-4 w-28" />}
          />
        ))}
      </Card>
      {person && !person.hasNotifications ? (
        <Text className="text-center type-description text-muted-foreground">
          {messages.cannotReceive}
        </Text>
      ) : (
        <Button title={messages.sendRow} disabled={!person} onPress={onMessage} />
      )}
      <Text className="text-center type-caption text-muted-foreground">{messages.privacy}</Text>
    </View>
  );
}
