import { toast } from "@/lib/toast";
import { router } from "expo-router";
import { useLeaveGroup } from "@/features/split/groups/hooks/use-group-action";

const mockRun = jest.fn();
const mockAllowLeaving = jest.fn();
jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("expo-router", () => ({
  router: { dismissTo: jest.fn() },
  usePreventRemove: () => mockAllowLeaving,
}));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: (value: unknown) => [value, jest.fn()],
}));
jest.mock("@/features/split/shared/use-split-action", () => ({
  useSplitAction: () => ({ run: mockRun }),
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
