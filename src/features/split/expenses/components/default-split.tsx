import { Alert } from "react-native";
import { SplitPicker } from "./split-picker";
import { router, usePreventRemove } from "expo-router";
import type { Settings } from "@/features/split/expenses/expenses.schemas";
import { EXAMPLE_SPLIT } from "@/features/split/expenses/expenses.constants";
import { useDefaultSplit } from "@/features/split/expenses/hooks/use-expenses";
import type { Member, Share, SplitRule } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type DefaultSplitProps = { ledgerId: string; members: Member[]; settings: Settings };
export function DefaultSplit({ ledgerId, members, settings }: DefaultSplitProps) {
  const { rule, isStale, apply, saving, uncertain, error } = useDefaultSplit(
    ledgerId,
    members,
    settings,
  );
  const allowLeaving = usePreventRemove(saving);
  async function save(value: SplitRule, shares: Share[]) {
    if (!(await apply(value, shares))) return;
    allowLeaving();
    router.back();
    Alert.alert(messages.savedRule);
  }
  return (
    <SplitPicker
      defaults
      total={EXAMPLE_SPLIT.totalPaise}
      currency={EXAMPLE_SPLIT.currency}
      members={members}
      rule={rule}
      stale={isStale}
      busy={saving}
      readOnly={uncertain}
      error={error}
      onApply={save}
    />
  );
}
