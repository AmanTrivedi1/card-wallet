import { router } from "expo-router";
import { useGroupForm } from "@/features/split/groups/hooks/use-group-form";
import { saveGroup } from "@/features/split/groups/services/groups.service";

let mockValues = { name: "Goa", type: "home", start: "", end: "" };
let mockRequests = 0;

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@/features/split/groups/services/groups.service", () => ({ saveGroup: jest.fn() }));
jest.mock("@/features/split/groups/hooks/use-groups", () => ({ useGroup: () => ({}) }));
jest.mock("@/features/split/shared/use-split-user", () => ({ useSplitUser: () => ({ id: "me" }) }));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => `request-${++mockRequests}` }));
jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  usePreventRemove: () => jest.fn(),
}));
jest.mock("react-hook-form", () => ({
  useForm: () => ({ handleSubmit: (save: (values: object) => unknown) => () => save(mockValues) }),
  useWatch: () => [],
}));
// Exercise the submit handler without mounting a native screen.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: (current: unknown) => ({ current }),
  useState: (value: unknown) => [value, jest.fn()],
  useEffect: jest.fn(),
}));

it("resends the same group after a lost answer, then starts fresh after a refusal", async () => {
  const save = (saveGroup as jest.Mock)
    .mockRejectedValueOnce(new Error("Response lost"))
    .mockResolvedValueOnce({ ok: false, error: "invalid" })
    .mockResolvedValueOnce({ ok: true, id: "group" });
  const { submit } = useGroupForm();

  await submit();
  mockValues = { ...mockValues, name: "Goa trip" };
  await submit();
  expect(save.mock.calls[1].slice(0, 3)).toEqual(save.mock.calls[0].slice(0, 3));
  expect(router.replace).not.toHaveBeenCalled();

  await submit();
  expect(save.mock.calls[2][1]).not.toBe(save.mock.calls[0][1]);
  expect(save.mock.calls[2][2].name).toBe("Goa trip");
  expect(router.replace).toHaveBeenCalledTimes(1);
});
