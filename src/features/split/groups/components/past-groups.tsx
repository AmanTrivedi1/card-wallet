import { Text } from "react-native";
import { GroupList } from "./group-list";
import { Screen } from "@/components/ui/screen";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";

export function PastGroups() {
  return (
    <Screen contentClassName="gap-space-xs">
      <ExpenseHeading title={messages.pastTitle} accent={messages.pastAccent} />
      <GroupList
        isPast
        empty={<Text className="font-body text-muted-foreground">{messages.pastEmpty}</Text>}
      />
    </Screen>
  );
}
