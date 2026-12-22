import { Text } from "react-native";
import { Screen } from "@/components/ui/screen";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { GroupList } from "./group-list";

export function PastGroups() {
  return (
    <Screen contentClassName="gap-2">
      <ExpenseHeading title={messages.pastTitle} accent={messages.pastAccent} />
      <GroupList
        isPast
        empty={<Text className="font-body text-muted-foreground">{messages.pastEmpty}</Text>}
      />
    </Screen>
  );
}
