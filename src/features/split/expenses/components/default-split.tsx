import { SplitPicker } from "./split-picker";
import type { Member } from "@/features/split/expenses/expenses.types";
import type { Settings } from "@/features/split/expenses/expenses.schemas";
import { EXAMPLE_SPLIT } from "@/features/split/expenses/expenses.constants";
import { useDefaultSplit } from "@/features/split/expenses/hooks/use-expenses";

export type DefaultSplitProps = { ledgerId: string; members: Member[]; settings: Settings };
export function DefaultSplit({ ledgerId, members, settings }: DefaultSplitProps) {
  const { rule, isStale, apply, saving, uncertain, error } = useDefaultSplit(
    ledgerId,
    members,
    settings,
  );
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
      onApply={apply}
    />
  );
}
