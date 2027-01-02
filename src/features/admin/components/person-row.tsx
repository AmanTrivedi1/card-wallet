import { cn } from "@/utils/cn";
import { Text } from "react-native";
import { getInitials } from "@/utils/format";
import { ADMIN_MESSAGES } from "@/features/admin/admin.messages";
import { CompactRow } from "@/features/split/shared/compact-row";
import type { AdminPerson } from "@/features/admin/admin.schemas";

export type PersonRowProps = { person: AdminPerson; onPress: () => void };

export function PersonRow({ person, onPress }: PersonRowProps) {
  return (
    <CompactRow
      hasDivider
      badge={
        <Text className="type-small-strong text-secondary-foreground">
          {getInitials(person.name)}
        </Text>
      }
      title={person.name}
      detail={person.email}
      onPress={onPress}
    >
      <Text
        className={cn(
          "type-strong",
          person.isBlocked
            ? "text-warning"
            : person.isOldVersion
              ? "text-destructive"
              : "text-success",
        )}
      >
        {person.isBlocked ? ADMIN_MESSAGES.blocked : person.version}
      </Text>
    </CompactRow>
  );
}
