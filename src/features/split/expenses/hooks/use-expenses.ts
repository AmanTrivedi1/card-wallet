import { z } from "zod";
import { Keyboard } from "react-native";
import { toIsoDate } from "@/utils/date";
import { useEffect, useState } from "react";
import { isOutdated } from "@/lib/query-client";
import { useSaveEntry } from "./use-save-entry";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { parseAmount } from "@/features/split/shared/money";
import { useGroups } from "@/features/split/groups/hooks/use-groups";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { EXAMPLE_SPLIT } from "@/features/split/expenses/expenses.constants";
import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { GroupMember } from "@/features/split/invitations/invitations.schemas";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { EQUAL_SPLIT, needsReview } from "@/features/split/expenses/utils/allocate-shares";
import { allocateRefund, refundableShares } from "@/features/split/expenses/utils/refunds";
import {
  useAllMembers,
  useConnections,
  useMembers,
} from "@/features/split/invitations/hooks/use-invitations";
import type {
  Member,
  Payment,
  RefundDraft,
  Share,
  SplitRule,
} from "@/features/split/expenses/expenses.types";
import {
  router,
  usePreventRemove,
  useLocalSearchParams,
  useNavigation,
  type NativeStackNavigationProp,
} from "expo-router";
import {
  refundFormSchema,
  type Expense,
  type RefundFormValues,
  type Settings,
} from "@/features/split/expenses/expenses.schemas";
import {
  fetchExpense,
  fetchExpenseHistory,
  fetchRefunds,
  fetchSettings,
  recordRefund,
  saveExpense,
  setExpenseDeleted,
} from "@/features/split/expenses/services/expenses.service";

const PAGE_SIZE = 30;

function useLedgerSettings(ledgerId: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "settings", ledgerId],
    queryFn: user ? ({ signal }) => fetchSettings(ledgerId, signal) : skipToken,
  });
}
export function useExpense(id?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "expense", id],
    queryFn: user && id ? ({ signal }) => fetchExpense(id, signal) : skipToken,
  });
}

export function useRefunds(expenseId?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "refunds", expenseId],
    queryFn: user && expenseId ? ({ signal }) => fetchRefunds(expenseId, signal) : skipToken,
  });
}

export function useExpenseHistory(expenseId: string) {
  const user = useSplitUser();
  return useInfiniteQuery({
    queryKey: ["split", user?.id, "expense-history", expenseId],
    initialPageParam: null as number | null,
    queryFn: user
      ? ({ pageParam, signal }) => fetchExpenseHistory(expenseId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1)?.revision : undefined),
  });
}

export function useSaveExpense(originalId?: string) {
  const { refetch } = useExpense(originalId);
  return useSaveEntry(saveExpense, originalId ? refetch : undefined);
}

export function useSetExpenseDeleted(expenseId: string) {
  const { refetch } = useExpense(expenseId);
  return useSaveEntry(setExpenseDeleted, refetch);
}

function toMember(member: GroupMember, userId: string): Member {
  const name = member.user_id === userId ? messages.you : member.display_alias;
  return { id: member.user_id, name };
}

type LedgerOptions = { ledgerId: string; userId: string; groupName?: string; defaults?: boolean };

export function useExpenseLedger({ ledgerId, userId, groupName, defaults }: LedgerOptions) {
  const settings = useLedgerSettings(ledgerId);
  const people = useMembers(ledgerId);
  const retry = () => {
    void people.refetch();
    void settings.refetch();
  };
  async function refreshMembers() {
    const [current, result] = await Promise.all([settings.refetch(), people.refetch()]);
    if (result.isError || !result.data || current.isError || !current.data) return null;
    return { ids: result.data.map((member) => member.user_id), revision: current.data.revision };
  }

  if (isOutdated(settings) || isOutdated(people)) return { status: "loading" } as const;
  if (!people.data || settings.data === undefined) return { status: "failed", retry } as const;

  const members = people.data.map((member) => toMember(member, userId));
  const isDirect = settings.data?.kind === "direct" && members.length === 2;
  const friend = isDirect ? members.find((member) => member.id !== userId) : undefined;
  const name = groupName ?? friend?.name;
  if (
    !settings.data ||
    (defaults && settings.data.kind !== "group") ||
    !name ||
    !members.some((member) => member.id === userId)
  )
    return { status: "unavailable" } as const;

  return {
    status: "ready",
    settings: settings.data,
    lastCurrency: settings.data.split_expenses[0]?.currency ?? "INR",
    members,
    name,
    isDirect,
    refreshMembers,
  } as const;
}

export function useSavedExpense(id: string, userId: string) {
  const query = useExpense(id);
  const entry = query.data;
  const people = useAllMembers(entry?.ledger_id);
  const retry = () => {
    void query.refetch();
    if (entry) void people.refetch();
  };

  if (isOutdated(query) || (entry && isOutdated(people))) return { status: "loading" } as const;
  if (!entry || !people.data?.length) return { status: "unavailable", retry } as const;

  const everyone = people.data.map((member) => toMember(member, userId));
  const departedIds = people.data
    .filter((member) => member.status === "left")
    .map((member) => member.user_id);
  const participants = [...entry.split_expense_payers, ...entry.split_expense_shares];
  return {
    status: "ready",
    view: {
      entry,
      userId,
      members: everyone.filter((member) => !departedIds.includes(member.id)),
      hasDeparted: participants.some(
        ({ member_id }) => member_id !== null && departedIds.includes(member_id),
      ),
      nameOf: (memberId: string | null) =>
        everyone.find((member) => member.id === memberId)?.name ?? GROUP_MESSAGES.formerMember,
      isStale: query.isError || people.isError,
      isRetrying: query.isFetching || people.isFetching,
      retry,
    },
  } as const;
}

type ActionContext = { entry: Expense; userId: string; members: Member[]; hasDeparted: boolean };

export function useExpenseActions({ entry, userId, members, hasDeparted }: ActionContext) {
  const { data: refunds } = useRefunds(entry.type === "purchase" ? entry.id : undefined);
  const { kind, archived_at: deletedGroupAt } = entry.split_ledgers;
  const isRefund = entry.type === "refund";
  const isOpen = !deletedGroupAt && (kind === "group" || members.length === 2);
  const canChange = isOpen && !hasDeparted;
  const refundable =
    refunds &&
    refundableShares(
      entry,
      refunds,
      members.map((member) => member.id),
    );
  const friend = members.find((member) => member.id !== userId);

  return {
    refunds: refunds ?? [],
    settleScope: kind === "group" ? { groupId: entry.ledger_id } : { friendId: friend?.id },
    canSettle: isOpen,
    canEdit: canChange && !isRefund,
    canRefund: canChange && !!refundable?.length,
    canDeleteRefund: canChange && isRefund,
  };
}

export function useDefaultSplit(ledgerId: string, members: Member[], settings: Settings) {
  // Keep the version that was opened, so a change by someone else is reported.
  const [{ default_split: rule, revision }] = useState(settings);
  const { save, saving, uncertain, error } = useSaveExpense();
  const apply = ({ method }: SplitRule, shares: Share[]) =>
    save({ ledgerId, type: "default", revision, method, ...EXAMPLE_SPLIT, shares });

  return {
    rule: rule ?? EQUAL_SPLIT,
    isStale:
      !!rule &&
      needsReview(
        rule,
        members.map((member) => member.id),
      ),
    apply,
    saving,
    uncertain,
    error,
  };
}

export function useRemainingShares(entry: Expense, members: Member[]) {
  const query = useRefunds(entry.id);
  if (isOutdated(query)) return { status: "loading" } as const;
  if (!query.data) return { status: "unavailable", retry: () => void query.refetch() } as const;
  const activeIds = members.map((member) => member.id);
  return {
    status: "ready",
    remaining: refundableShares(entry, query.data, activeIds) ?? [],
  } as const;
}

export function useRefundForm(original: Expense, remaining: Payment[]) {
  const { id: expenseId, currency } = original;
  const { refetch } = useRefunds(expenseId);
  const { save, saving, uncertain, error } = useSaveEntry(recordRefund, refetch);
  const [receiverId, setReceiverId] = useState(original.split_expense_payers[0]?.member_id);
  const [sent, setSent] = useState<RefundDraft | null>(null);
  const { isLeaving, askToLeave, leaveSheet } = useLeaveConfirmation();
  const limit = remaining.reduce((sum, share) => sum + share.paise, 0);
  const { control, handleSubmit } = useForm<RefundFormValues>({
    resolver: zodResolver(refundFormSchema(limit, currency)),
    defaultValues: { amount: "" },
  });
  const typed = parseAmount(useWatch({ control, name: "amount" }), currency, limit) ?? 0;
  const isLocked = saving || uncertain;

  const allowLeaving = usePreventRemove(!isLeaving && isLocked, (attempt) => {
    if (saving) return;
    askToLeave(attempt);
  });

  async function send(draft: RefundDraft) {
    Keyboard.dismiss();
    setSent(draft);
    if (!(await save(draft))) return;
    allowLeaving();
    router.dismissTo({ pathname: "/split/expenses/[expenseId]", params: { expenseId } });
  }
  const sendTyped = handleSubmit(async ({ amount }) => {
    if (!receiverId) return;
    await send({
      expenseId,
      receiverId,
      date: toIsoDate(new Date()),
      shares: allocateRefund(parseAmount(amount, currency, limit) ?? 0, remaining),
    });
  });

  return {
    control,
    limit,
    shares: (isLocked && sent?.shares) || allocateRefund(typed, remaining),
    receiverId,
    selectReceiver: (memberId: string) => {
      if (!isLocked) setReceiverId(memberId);
    },
    submit: () => void (uncertain && sent ? send(sent) : sendTyped()),
    isLocked,
    saving,
    uncertain,
    error,
    leaveSheet,
  };
}

export function useLedgerChoices(search: string) {
  const groups = useGroups();
  const connections = useConnections();
  const filter = search.trim().toLowerCase();
  const matches = (item: { name: string }) => item.name.toLowerCase().includes(filter);
  const matchingGroups = groups.data?.pages.flat().filter(matches) ?? [];
  const matchingFriends =
    connections.data?.friends.filter((friend) => !friend.isBlocked && matches(friend)) ?? [];
  const isLoading = groups.isPending || connections.isPending;
  const hasFailed = groups.isError || connections.isError;

  return {
    groups: matchingGroups,
    friends: matchingFriends,
    isLoading,
    hasData: !!groups.data || !!connections.data,
    hasFailed,
    isEmpty: !isLoading && !hasFailed && !matchingGroups.length && !matchingFriends.length,
    isFiltered: filter !== "",
    isRetrying: groups.isFetching || connections.isFetching,
    retry: () => {
      if (groups.isError) void groups.refetch();
      if (connections.isError) void connections.refetch();
    },
    hasMoreGroups: groups.hasNextPage,
    isLoadingMore: groups.isFetchingNextPage,
    loadMoreGroups: () => void groups.fetchNextPage(),
  };
}

const savedParam = z.enum(["default", "purchase", "iou"]).optional().catch(undefined);

export function useSavedMessage() {
  const saved = savedParam.parse(useLocalSearchParams().saved);
  const navigation =
    useNavigation<NativeStackNavigationProp<{ ledger: { saved?: string } }, "ledger">>();
  useEffect(
    () => navigation.addListener("blur", () => navigation.setParams({ saved: undefined })),
    [navigation],
  );
  return saved && messages.savedNotice[saved];
}
