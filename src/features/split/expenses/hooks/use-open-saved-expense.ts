import { router, useNavigation } from "expo-router";
import type { DraftOptions } from "./use-expense-draft";
import type { ExpenseDraft } from "@/features/split/expenses/expenses.types";

type Options = Pick<DraftOptions, "ledgerId" | "userId" | "members" | "direct" | "original">;

export function useOpenSavedExpense({ ledgerId, userId, members, direct, original }: Options) {
  const navigation = useNavigation();

  return ({ type: saved }: ExpenseDraft) => {
    if (original) {
      router.dismissTo({
        pathname: "/split/expenses/[expenseId]",
        params: { expenseId: original.id },
      });
      return;
    }
    const friend = direct && members.find((member) => member.id !== userId);
    const ledger = friend
      ? ({
          pathname: "/split/friends/[friendId]",
          params: { friendId: friend.id, saved },
        } as const)
      : ({
          pathname: "/split/groups/[groupId]",
          params: { groupId: ledgerId, saved },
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
  };
}
