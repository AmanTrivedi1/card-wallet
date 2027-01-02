import { HistoryList, type HistoryListProps } from "@/features/split/shared/history-list";

const mockScroll = jest.fn();
jest.mock("lucide-react-native", () => ({}));
jest.mock("@/components/ui/use-pull-to-refresh", () => ({ usePullToRefresh: () => undefined }));
// Run the list as a plain function, without mounting a native screen.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: () => ({ current: { scrollToOffset: mockScroll } }),
  useEffect: (effect: () => void) => effect(),
}));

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

function render(query: Partial<Query>, items: Item[] = [], savedId?: string) {
  const { data, ListEmptyComponent, ListFooterComponent } = HistoryList({
    header: <></>,
    query: { ...loaded, ...query },
    items,
    savedId,
    empty,
    skeleton,
    errorMessage: "Couldn’t load.",
    renderItem: () => <></>,
  }).props;
  return {
    data,
    placeholder: ListEmptyComponent,
    footer: ListFooterComponent.props.children?.props,
  };
}

const item = { id: "a" };
const firstLoad = { isStale: true, isFetchedAfterMount: false, isFetching: true };

it("shows the skeleton on the first load, and hides a copy that changed since", () => {
  expect(render(firstLoad).placeholder).toBe(skeleton);
  expect(render(firstLoad, [item])).toMatchObject({ data: [], placeholder: skeleton });
});

it("shows the empty state only after a successful load", () => {
  expect(render({}).placeholder).toBe(empty);
  expect(render({ isError: true }).placeholder).toBeUndefined();
});

it("keeps the rows during a refresh", () => {
  expect(render({ isFetching: true }, [item]).data).toEqual([item]);
});

it("says what failed when there are no rows, or no more rows, to show", () => {
  const message = "Couldn’t load.";
  expect(render({ isError: true }).footer).toMatchObject({ isFirstLoad: true, message });
  const morePages = { isError: true, isFetchNextPageError: true };
  expect(render(morePages, [item]).footer).toMatchObject({ isFirstLoad: false, message });
});

it("says the rows may be old when a refresh fails", () => {
  expect(render({ isError: true }, [item]).footer).toMatchObject({
    isFirstLoad: false,
    message: "Couldn’t refresh. These details may be out of date.",
  });
});

it("goes back to the top only when asked, such as after a save", () => {
  render({}, [item]);
  expect(mockScroll).not.toHaveBeenCalled();
  render({}, [item], "a");
  expect(mockScroll).toHaveBeenCalledWith({ offset: 0, animated: false });
});

it("puts one heading above each group", () => {
  const items = ["Today a", "Today b", "Yesterday c"].map((id) => ({ id }));
  const { renderItem } = HistoryList({
    header: <></>,
    query: loaded,
    items,
    empty,
    skeleton,
    errorMessage: "",
    groupOf: ({ id }) => id.split(" ")[0]!,
    renderItem: () => <></>,
  }).props;
  const headings = items.map(
    (entry, index) => renderItem({ item: entry, index }).props.children[0]?.props.children ?? null,
  );
  expect(headings).toEqual(["Today", null, "Yesterday"]);
});
