import { HistoryList, type HistoryListProps } from "@/features/split/shared/history-list";

jest.mock("lucide-react-native", () => ({}));

type Item = { id: string };
type Query = HistoryListProps<Item>["query"];

const skeleton = <></>;
const empty = <></>;
const loaded: Query = {
  isStale: false,
  isFetchedAfterMount: true,
  isError: false,
  isFetching: false,
  isFetchNextPageError: false,
  isFetchingNextPage: false,
  hasNextPage: false,
  refetch: jest.fn(),
  fetchNextPage: jest.fn(),
};

function render(query: Partial<Query>, items: Item[] = []) {
  const { data, ListEmptyComponent } = HistoryList({
    header: <></>,
    query: { ...loaded, ...query },
    items,
    empty,
    skeleton,
    errorMessage: "",
    renderItem: () => <></>,
  }).props;
  return { data, placeholder: ListEmptyComponent };
}

const item = { id: "a" };
const firstLoad = { isStale: true, isFetchedAfterMount: false, isFetching: true };

it("shows the skeleton on the first load, and hides a copy that changed since", () => {
  expect(render(firstLoad).placeholder).toBe(skeleton);
  expect(render(firstLoad, [item])).toEqual({ data: [], placeholder: skeleton });
});

it("shows the empty state only after a successful load", () => {
  expect(render({}).placeholder).toBe(empty);
  expect(render({ isError: true }).placeholder).toBeUndefined();
});

it("keeps the rows during a refresh", () => {
  expect(render({ isFetching: true }, [item]).data).toEqual([item]);
});
