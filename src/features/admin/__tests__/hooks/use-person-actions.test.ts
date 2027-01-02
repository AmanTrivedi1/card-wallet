import { toast } from "@/lib/toast";
import { router } from "expo-router";
import { managePerson } from "@/features/admin/services/admin.service";
import { usePersonActions } from "@/features/admin/hooks/use-person-actions";

let mockState: unknown[] = [];
let mockRefs: { current: unknown }[] = [];
let mockStateIndex = 0;
let mockRefIndex = 0;
let mockRequests = 0;
const mockInvalidate = jest.fn();

jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("@/features/admin/services/admin.service", () => ({ managePerson: jest.fn() }));
jest.mock("@/features/vault/hooks/use-unlocked-user-id", () => ({
  // The first hook of every render.
  useUnlockedUserId: () => {
    mockStateIndex = 0;
    mockRefIndex = 0;
    return "me";
  },
}));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
  useMutation: ({ mutationFn }: { mutationFn: () => Promise<unknown> }) => ({
    mutateAsync: mutationFn,
  }),
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => `request-${++mockRequests}` }));
jest.mock("expo-router", () => ({ router: { back: jest.fn() } }));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: (current: unknown) => (mockRefs[mockRefIndex++] ??= { current }),
  useState: (initial: unknown) => {
    const index = mockStateIndex++;
    if (!(index in mockState)) mockState[index] = initial;
    return [mockState[index], (next: unknown) => (mockState[index] = next)];
  },
}));

const useRendered = () => usePersonActions({ id: "priya", name: "Priya Shah" });
const settle = () => new Promise(setImmediate);
const manage = jest.mocked(managePerson);

beforeEach(() => {
  mockState = [];
  mockRefs = [];
  jest.clearAllMocks();
});

it("needs the typed name only to delete", () => {
  useRendered().ask("blocked");
  expect(useRendered().canConfirm).toBe(true);
  useRendered().ask("deleted");
  expect(useRendered().canConfirm).toBe(false);
  useRendered().setTypedName("Priya");
  expect(useRendered().canConfirm).toBe(false);
  useRendered().setTypedName(" priya shah ");
  expect(useRendered().canConfirm).toBe(true);
});

it("repeats the same request after a lost answer, and a new question is a new request", async () => {
  manage.mockRejectedValueOnce(new Error("Answer lost")).mockResolvedValue({ ok: true });
  useRendered().ask("blocked");
  useRendered().confirm();
  await settle();
  expect(useRendered()).toMatchObject({
    isOpen: true,
    error: expect.stringContaining("Try again"),
  });
  useRendered().confirm();
  await settle();
  expect(manage.mock.calls[1]).toEqual(manage.mock.calls[0]);
  expect(useRendered().isOpen).toBe(false);
  expect(toast.add).toHaveBeenCalledWith({ title: "Priya Shah is blocked" });
  expect(router.back).not.toHaveBeenCalled();

  useRendered().ask("unblocked");
  useRendered().confirm();
  await settle();
  expect(manage.mock.calls[2]?.[1]).not.toBe(manage.mock.calls[0]?.[1]);
});

it("leaves the page after a delete, and stays when the server refuses", async () => {
  manage.mockResolvedValueOnce({ ok: false, error: "unavailable" });
  useRendered().ask("deleted");
  useRendered().confirm();
  await settle();
  expect(useRendered()).toMatchObject({ isOpen: true, error: expect.stringContaining("admin") });
  expect(router.back).not.toHaveBeenCalled();
  manage.mockResolvedValueOnce({ ok: true });
  useRendered().confirm();
  await settle();
  expect(router.back).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ["admin", "me"] });
});
