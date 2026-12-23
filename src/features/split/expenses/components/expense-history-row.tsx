import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Repeat } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { getInitials } from "@/utils/format";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { HistoryEvent } from "@/features/split/expenses/expenses.schemas";
import { describeChanges } from "@/features/split/expenses/utils/expense-history";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

export type ExpenseHistoryRowProps = {
  event: HistoryEvent;
  isMine: boolean;
  hasDivider: boolean;
};
export function ExpenseHistoryRow({ event, isMine, hasDivider }: ExpenseHistoryRowProps) {
  const { colors } = useTheme();
  const isAutomatic = event.event_type === "bill_added";
  const action = messages.events[event.event_type];
  const actor = isMine ? messages.you : (event.actor_alias ?? GROUP_MESSAGES.formerMember);
  return (
    <View
      className={cn("flex-row gap-space-sm py-space-sm", hasDivider && "border-t border-border")}
    >
      <View className="size-9 items-center justify-center rounded-full bg-secondary">
        {isAutomatic ? (
          <Repeat color={colors.accent} size={ICON_SIZE.sm} />
        ) : (
          <Text className="type-small-strong text-accent">
            {getInitials(event.actor_alias ?? actor)}
          </Text>
        )}
      </View>
      <View className="flex-1">
        <Text className="type-row-title text-foreground">
          {isAutomatic ? action : actor + " " + action}
        </Text>
        <Text className="type-description text-muted-foreground">
          {time.format(new Date(event.created_at))}
        </Text>
        {describeChanges(event.changes).map((change) => (
          <Text key={change} className="type-description text-foreground">
            {change}
          </Text>
        ))}
      </View>
    </View>
  );
}
