import { BackgroundTaskResult } from "expo-background-task";
import { showStatementNotification } from "@/lib/notifications";
import { checkGmail } from "@/features/statements/services/gmail-account.service";
import { readSavedGmailConnection, type GmailConnection } from "@/lib/gmail-connection";
import "@/features/statements/services/gmail-daily-check.service";

let mockTask: () => Promise<BackgroundTaskResult>;
jest.mock("expo-task-manager", () => ({
  defineTask: (_: string, task: typeof mockTask) => (mockTask = task),
}));
jest.mock("expo-background-task", () => ({ BackgroundTaskResult: { Success: 1, Failed: 2 } }));
jest.mock("@/lib/notifications", () => ({ showStatementNotification: jest.fn() }));
jest.mock("@/lib/gmail-connection", () => ({ readSavedGmailConnection: jest.fn() }));
jest.mock("@/features/statements/services/gmail-account.service", () => ({
  checkGmail: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(readSavedGmailConnection).mockResolvedValue({ userId: "alice" } as GmailConnection);
});

it("notifies only when something new was found", async () => {
  jest.mocked(checkGmail).mockResolvedValueOnce(0).mockResolvedValueOnce(2);
  await expect(mockTask()).resolves.toBe(BackgroundTaskResult.Success);
  expect(showStatementNotification).not.toHaveBeenCalled();
  await mockTask();
  expect(showStatementNotification).toHaveBeenCalledTimes(1);
});

it("does nothing after Gmail was disconnected", async () => {
  jest.mocked(readSavedGmailConnection).mockResolvedValueOnce(null);
  await expect(mockTask()).resolves.toBe(BackgroundTaskResult.Success);
  expect(checkGmail).not.toHaveBeenCalled();
});

it("stays quiet when the check fails", async () => {
  jest.mocked(checkGmail).mockRejectedValueOnce(new Error("offline"));
  await expect(mockTask()).resolves.toBe(BackgroundTaskResult.Failed);
  expect(showStatementNotification).not.toHaveBeenCalled();
});
