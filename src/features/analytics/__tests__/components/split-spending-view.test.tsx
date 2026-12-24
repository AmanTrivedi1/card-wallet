import { Children, isValidElement } from "react";
import { RetryNotice } from "@/components/ui/retry-notice";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SplitSpendingView } from "@/features/analytics/components/split-spending-view";
import { SplitSpendingContent } from "@/features/analytics/components/split-spending-content";
import { SplitSpendingSkeleton } from "@/features/analytics/components/split-spending-skeleton";
import { SplitSpendingFilterSheet } from "@/features/analytics/components/split-spending-filter-sheet";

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

it("offers the filters only once there is something to filter", () => {
  const filterOf = (state: Partial<SplitSpendingState>) =>
    shown(state).find(({ type }) => type === ScreenHeader)?.props;
  const openFilters = jest.fn();
  const ready = { hasData: true, summary: "All", isFiltered: false, openFilters };
  expect(filterOf({ isLoading: true, openFilters })).toMatchObject({
    subtitle: undefined,
    action: { props: { onPress: undefined } },
  });
  expect(filterOf(ready)).toMatchObject({
    subtitle: "All",
    action: { props: { onPress: openFilters } },
  });
});

it("keeps the charts behind the open filters", () => {
  expect(types({ hasData: true, isFiltering: true })).toEqual(
    expect.arrayContaining([SplitSpendingContent, SplitSpendingFilterSheet]),
  );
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
