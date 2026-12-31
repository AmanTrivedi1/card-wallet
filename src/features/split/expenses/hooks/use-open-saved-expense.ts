import { toast } from "@/lib/toast";
import { router, useNavigation } from "expo-router";
import type { DraftOptions } from "./use-expense-draft";
import type { ExpenseDraft } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

type Options = Pick<DraftOptions, "ledgerId" | "userId" | "members" | "direct" | "original">;

export function useOpenSavedExpense({ ledgerId, userId, members, direct, original }: Options) {
  const navigation = useNavigation();

  function openLedger(savedExpenseId: string) {
    const friend = direct && members.find((member) => member.id !== userId);
    const ledger = friend
      ? ({
          pathname: "/split/friends/[friendId]",
          params: { friendId: friend.id, savedExpenseId },
        } as const)
      : ({
          pathname: "/split/groups/[groupId]",
          params: { groupId: ledgerId, savedExpenseId },
        } as const);
    const isOpen = navigation
      .getState()
      ?.routes.some((route) => "/" + route.name === ledger.pathname);
    if (isOpen) {
      router.dismissTo(ledger);
      return;
    }
    router.dismissTo("/split");
    router.navigate(ledger);
  }

  return (type: ExpenseDraft["type"], savedExpenseId: string) => {
    if (original)
      router.dismissTo({
        pathname: "/split/expenses/[expenseId]",
        params: { expenseId: original.id },
      });
    else openLedger(savedExpenseId);
    toast.add({ title: original ? messages.savedToast.edited : messages.savedToast[type] });
  };
}
