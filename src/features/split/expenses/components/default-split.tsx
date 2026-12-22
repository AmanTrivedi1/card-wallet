import { router, usePreventRemove } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Settings } from "@/features/split/expenses/expenses.schemas";
import type { Member, Share, SplitRule } from "@/features/split/expenses/expenses.types";
import { useSaveEntry } from "@/features/split/expenses/hooks/use-save-entry";
import { saveExpense } from "@/features/split/expenses/services/expenses.service";
import { needsReview, EQUAL_SPLIT } from "@/features/split/expenses/utils/allocate-shares";
import { SplitPicker } from "./split-picker";

const EXAMPLE_TOTAL = 200_000;
export type DefaultSplitProps = { ledgerId: string; members: Member[]; settings: Settings };
export function DefaultSplit({ ledgerId, members, settings }: DefaultSplitProps) {
  const [original] = useState(settings);
  const { save, saving, error, uncertain } = useSaveEntry(saveExpense);
  const disable = usePreventRemove(saving);
  const rule = original.default_split;
  const stale =
    !!rule &&
    needsReview(
      rule,
      members.map((member) => member.id),
    );
  async function apply(value: SplitRule, shares: Share[]) {
    const saved = await save({
      ledgerId,
      type: "default",
      revision: original.revision,
      method: value.method,
      totalPaise: EXAMPLE_TOTAL,
      currency: "INR",
      shares,
    });
    if (!saved) return;
    disable();
    router.back();
    Alert.alert(messages.savedRule);
  }
  return (
    <SplitPicker
      defaults
      total={EXAMPLE_TOTAL}
      currency="INR"
      members={members}
      rule={rule ?? EQUAL_SPLIT}
      stale={stale}
      busy={saving}
      readOnly={uncertain}
      error={error}
      onApply={apply}
    />
  );
}
