import { Children, isValidElement } from "react";
import { RetryNotice } from "@/components/ui/retry-notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SplitSpendingView } from "@/features/analytics/components/split-spending-view";
import { SplitSpendingContent } from "@/features/analytics/components/split-spending-content";
import { SplitSpendingSkeleton } from "@/features/analytics/components/split-spending-skeleton";

jest.mock("@/lib/supabase", () => ({}));
jest.mock("lucide-react-native", () => ({}));

function shown(state: Partial<SplitSpendingState>) {
  const screen = SplitSpendingView({
    spending: { view: "totals", month: null, ...state } as SplitSpendingState,
  });
  return Children.toArray(screen.props.children).filter(isValidElement);
}
const types = (state: Partial<SplitSpendingState>) => shown(state).map((element) => element.type);

it("keeps the tabs and shows the skeleton of the chosen one on the first load", () => {
  const loading = { isLoading: true, hasData: false, hasFailed: false };
  expect(types(loading)).toContain(SegmentedControl);
  expect(types(loading)).not.toContain(SplitSpendingContent);
  expect(shown(loading).find(({ type }) => type === SplitSpendingSkeleton)?.props).toEqual({
    view: "totals",
    hasMonth: false,
  });
});

it("shows only the error when the first load fails", () => {
  const failed = types({ isLoading: true, hasData: false, hasFailed: true });
  expect(failed).toContain(RetryNotice);
  expect(failed).not.toContain(SplitSpendingSkeleton);
  expect(failed).not.toContain(SegmentedControl);
});

it("keeps the content when a refresh fails", () => {
  const stale = types({ isLoading: false, hasData: true, hasFailed: true });
  expect(stale).toEqual(expect.arrayContaining([RetryNotice, SplitSpendingContent]));
  expect(stale).not.toContain(SplitSpendingSkeleton);
});
