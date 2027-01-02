import { toast } from "@/lib/toast";
import { router } from "expo-router";
import { sendMessage } from "@/features/admin/services/admin.service";
import { useMessageForm } from "@/features/admin/hooks/use-message-form";

let mockValues = { title: "Hello", body: "First" };
let mockRequests = 0;

jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("@/features/admin/services/admin.service", () => ({ sendMessage: jest.fn() }));
jest.mock("@/features/admin/hooks/use-admin", () => ({
  useAdminSummary: () => ({ data: { notificationsOn: 5, oldVersionsReached: 2 } }),
}));
jest.mock("@/features/vault/hooks/use-unlocked-user-id", () => ({
  useUnlockedUserId: () => "me",
}));
jest.mock("@tanstack/react-query", () => ({
  useMutation: ({ mutationFn }: { mutationFn: (value: unknown) => Promise<unknown> }) => ({
    mutateAsync: mutationFn,
  }),
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => `request-${++mockRequests}` }));
jest.mock("expo-router", () => ({
  router: { back: jest.fn() },
  usePreventRemove: () => jest.fn(),
}));
jest.mock("react-hook-form", () => ({
  useForm: () => ({ handleSubmit: (send: (values: object) => unknown) => () => send(mockValues) }),
}));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: (current: unknown) => ({ current }),
  useState: (value: unknown) => [value, jest.fn()],
}));

it("starts with everyone, or with the one person it was opened for", () => {
  expect(useMessageForm(null)).toMatchObject({ audience: "everyone", reached: 5 });
  expect(useMessageForm("priya")).toMatchObject({ audience: "onePerson", reached: 1 });
});

it("repeats the same message after a lost answer, then starts fresh after a refusal", async () => {
  const send = jest
    .mocked(sendMessage)
    .mockRejectedValueOnce(new Error("Answer lost"))
    .mockResolvedValueOnce({ ok: false, error: "invalid" })
    .mockResolvedValueOnce({ ok: true, reached: 1 });
  const { confirm } = useMessageForm("priya");

  await confirm();
  mockValues = { ...mockValues, body: "Changed" };
  await confirm();
  expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
  expect(send.mock.calls[0]?.[2]).toMatchObject({ audience: "onePerson", personId: "priya" });
  expect(router.back).not.toHaveBeenCalled();

  await confirm();
  expect(send.mock.calls[2]?.[1]).not.toBe(send.mock.calls[0]?.[1]);
  expect(send.mock.calls[2]?.[2].body).toBe("Changed");
  expect(router.back).toHaveBeenCalledTimes(1);
  expect(toast.add).toHaveBeenCalledWith({ title: "Sent to 1 person" });
});
