import { toast } from "@/lib/toast";
import { setAppPaused } from "@/features/admin/services/admin.service";
import { usePauseSwitch } from "@/features/admin/hooks/use-pause-switch";

type Options = {
  run: (userId: string, requestId: string, action: string) => Promise<unknown>;
  onDone: (action: string) => void;
};

jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("@/features/admin/services/admin.service", () => ({ setAppPaused: jest.fn() }));
jest.mock("@/features/admin/hooks/use-confirmed-action", () => ({
  useConfirmedAction: (options: unknown) => options,
}));

it("pauses and opens the app, and says which one happened", async () => {
  const { run, onDone } = usePauseSwitch() as unknown as Options;
  await run("me", "request-1", "paused");
  await run("me", "request-2", "resumed");
  expect(jest.mocked(setAppPaused).mock.calls).toEqual([
    ["me", "request-1", true],
    ["me", "request-2", false],
  ]);
  onDone("paused");
  onDone("resumed");
  expect(jest.mocked(toast.add).mock.calls.map(([{ title }]) => title)).toEqual([
    "The app is paused",
    "The app is running again",
  ]);
});
