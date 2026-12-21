import { useLocalSearchParams } from "expo-router";
import { z } from "zod";
import { StatusScreen } from "@/components/ui/status-screen";
import { ExpenseLoader } from "@/features/split/expenses/components/expense-loader";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export default function NewExpenseScreen() {
  const user = useSplitUser();
  const { groupId, friendLedgerId, defaults } = useLocalSearchParams();
  const id = z.uuid().safeParse(groupId ?? friendLedgerId);
  if (!user) return null;
  if (!id.success)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
      />
    );
  const key = user.id + id.data;
  if (groupId)
    return (
      <GroupLoader groupId={id.data}>
        {(group) =>
          group.creatorId ? (
            <ExpenseLoader
              key={key}
              userId={user.id}
              ledgerId={group.id}
              groupName={group.name}
              defaults={defaults === "1"}
            />
          ) : (
            <StatusScreen
              message={messages.unavailable}
              action={{ label: messages.back, href: "/split" }}
            />
          )
        }
      </GroupLoader>
    );
  return <ExpenseLoader key={key} userId={user.id} ledgerId={id.data} />;
}
