import { toast } from "@/lib/toast";
import { router } from "expo-router";
import {
  useLeaveGroup,
  useSettledMemberAction,
} from "@/features/split/groups/hooks/use-group-action";

const mockRun = jest.fn();
const mockAllowLeaving = jest.fn();
const mockRetry = jest.fn();
let mockStatus: string;
jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("expo-router", () => ({
  router: { dismissTo: jest.fn(), navigate: jest.fn() },
  usePreventRemove: () => mockAllowLeaving,
}));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: (value: unknown) => [value, jest.fn()],
}));
jest.mock("@/features/split/shared/use-split-action", () => ({
  useSplitAction: () => ({ run: mockRun }),
}));
jest.mock("@/features/split/balances/hooks/use-balances", () => ({
  useSettledStatus: () => ({ status: mockStatus, retry: mockRetry }),
}));
jest.mock("@/features/split/groups/hooks/use-groups", () => ({ useGroups: () => ({}) }));
jest.mock("@/features/split/invitations/hooks/use-invitations", () => ({}));
jest.mock("@/features/split/groups/services/group-lifecycle.service", () => ({}));

beforeEach(() => jest.clearAllMocks());

it("returns to Split and says so after leaving", async () => {
  mockRun.mockResolvedValue({ ok: true });
  await useLeaveGroup("group").leave();
  expect(mockAllowLeaving).toHaveBeenCalledTimes(1);
  expect(router.dismissTo).toHaveBeenCalledWith("/split");
  expect(toast.add).toHaveBeenCalledWith({ title: "You left the group" });
});

it.each([undefined, { ok: false, error: "unsettled" }])(
  "stays on the screen when leaving is refused or unconfirmed",
  async (result) => {
    mockRun.mockResolvedValue(result);
    await useLeaveGroup("group").leave();
    expect(router.dismissTo).not.toHaveBeenCalled();
    expect(toast.add).not.toHaveBeenCalled();
  },
);

describe("leaving a group or removing a member", () => {
  const remove = jest.fn();
  function useAction(status: string, loading?: boolean) {
    mockStatus = status;
    return useSettledMemberAction("group", "member", { title: "Remove", loading, onPress: remove });
  }

  it("offers the balances instead while money is owed", () => {
    const { action, isUnsettled } = useAction("open");
    action.onPress();
    expect(isUnsettled).toBe(true);
    expect(remove).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith({
      pathname: "/split/groups/balances/[groupId]",
      params: { groupId: "group" },
    });
  });

  it("offers a retry when the balances are unknown", () => {
    const { action, notice } = useAction("unavailable");
    action.onPress();
    expect(notice).toBeDefined();
    expect(mockRetry).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();
  });

  it("waits for the balances and for the save", () => {
    expect(useAction("loading").action).toMatchObject({ loading: true });
    expect(useAction("settled", true).action).toMatchObject({ loading: true });
    expect(useAction("settled").action).toMatchObject({ title: "Remove", loading: false });
  });
});
