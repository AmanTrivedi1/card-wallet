import { useGroup } from "@/features/split/groups/hooks/use-groups";
import { GroupLoader } from "@/features/split/groups/components/group-loader";

jest.mock("lucide-react-native", () => ({}));
jest.mock("@/features/split/groups/hooks/use-groups", () => ({ useGroup: jest.fn() }));

const skeleton = <></>;
const content = <></>;
const group = { id: "g", isDeleted: false };

function render(query: object, options: { skeleton?: typeof skeleton } = { skeleton }) {
  const loaded = { isStale: false, isFetchedAfterMount: true, isError: false, isFetching: false };
  jest.mocked(useGroup).mockReturnValue({ ...loaded, ...query } as ReturnType<typeof useGroup>);
  return GroupLoader({ groupId: "g", children: () => content, ...options }) as typeof skeleton;
}

it("shows the skeleton until the latest group has loaded", () => {
  const outdated = { isStale: true, isFetchedAfterMount: false };
  expect(render(outdated)).toBe(skeleton);
  expect(render({ ...outdated, data: group })).toBe(skeleton);
  expect(render({ data: group })).toBe(content);
});

it("falls back to a spinner on screens without a skeleton", () => {
  const screen = render({ isStale: true, isFetchedAfterMount: false }, {});
  expect(screen.props).toMatchObject({ loading: true });
});

it("keeps the group during a refresh and offers a retry only after an error", () => {
  expect(render({ data: group, isFetching: true })).toBe(content);
  expect(render({ isError: true }).props).toMatchObject({ onRetry: expect.any(Function) });
  expect(render({}).props).toMatchObject({ onRetry: undefined });
});
