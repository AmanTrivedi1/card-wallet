import { Linking } from "react-native";
import * as Notifications from "expo-notifications";
import {
  allowNotifications,
  configureNotifications,
  ensureNotificationPermission,
  getPushToken,
  removePushToken,
  replaceScheduledNotifications,
} from "@/lib/notifications";

const mockDate = Date.now() + 86400000;
const mockPrevious = [
  {
    identifier: "old",
    content: { data: { cardId: "private" }, body: "Bill due tomorrow" },
    trigger: { type: "date", value: mockDate },
  },
  {
    identifier: "masked",
    content: { title: "Bank \u2022\u2022 1111" },
    trigger: { type: "date", date: mockDate },
  },
  { identifier: "new", content: { title: "Card Wallet" } },
];
jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getAllScheduledNotificationsAsync: jest.fn(async () => mockPrevious),
  cancelScheduledNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: "token" })),
  setAutoServerRegistrationEnabledAsync: jest.fn(),
  unregisterForNotificationsAsync: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: "date" },
}));

const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
const cancel = jest.mocked(Notifications.cancelScheduledNotificationAsync);
const message = { title: "Card Wallet", body: "Bill due tomorrow", date: new Date(mockDate) };

beforeEach(() => {
  jest.clearAllMocks();
  schedule.mockResolvedValue("replacement");
});

it("migrates legacy alerts at the original time before cancelling identifying copies", async () => {
  configureNotifications(message.title);
  // The empty sync runs after migration on the same queue.
  jest
    .mocked(Notifications.getAllScheduledNotificationsAsync)
    .mockResolvedValueOnce(mockPrevious as unknown as Notifications.NotificationRequest[])
    .mockResolvedValueOnce([]);
  await replaceScheduledNotifications("card", []);
  expect(cancel).toHaveBeenCalledTimes(2);
  expect(cancel).toHaveBeenCalledWith("masked");
  expect(cancel).toHaveBeenCalledWith("old");
  expect(schedule).toHaveBeenCalledTimes(2);
  expect(schedule).toHaveBeenNthCalledWith(1, {
    content: { title: message.title, body: message.body, data: { kind: "card" } },
    trigger: expect.objectContaining({ date: message.date }),
  });
  expect(cancel.mock.invocationCallOrder[0]).toBeGreaterThan(schedule.mock.invocationCallOrder[1]);
});

it("rolls back partial schedules without deleting existing reminders and permits a retry", async () => {
  schedule.mockResolvedValueOnce("partial").mockRejectedValueOnce(new Error("unavailable"));
  await expect(replaceScheduledNotifications("card", [message, message])).rejects.toThrow(
    "unavailable",
  );
  expect(cancel.mock.calls).toEqual([["partial"]]);
  expect(Notifications.cancelAllScheduledNotificationsAsync).not.toHaveBeenCalled();
  await replaceScheduledNotifications("card", [message, message]);
  expect(schedule).toHaveBeenCalledTimes(4);
  expect(cancel).toHaveBeenCalledWith("old");
  expect(cancel.mock.invocationCallOrder[1]).toBeGreaterThan(schedule.mock.invocationCallOrder[3]);
});

it("replaces shared bill reminders without removing card reminders", async () => {
  jest.mocked(Notifications.getAllScheduledNotificationsAsync).mockResolvedValueOnce([
    { identifier: "card", content: { data: { kind: "card" } } },
    { identifier: "shared", content: { data: { kind: "shared" } } },
    { identifier: "untagged", content: {} },
  ] as unknown as Notifications.NotificationRequest[]);
  await replaceScheduledNotifications("shared", []);
  expect(cancel.mock.calls).toEqual([["shared"]]);
});

it("shows one permission prompt to callers that ask together", async () => {
  const answers = await Promise.all([
    ensureNotificationPermission(),
    ensureNotificationPermission(),
  ]);
  expect(answers).toEqual([true, true]);
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
});

it("asks for a push token only when notifications are allowed", async () => {
  await expect(getPushToken()).resolves.toBeNull();
  expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValueOnce({ granted: true } as Notifications.NotificationPermissionsStatus);
  await expect(getPushToken()).resolves.toBe("token");
});

it("finishes a sign-out before the next account gets a token, even when it fails", async () => {
  jest
    .mocked(Notifications.unregisterForNotificationsAsync)
    .mockRejectedValueOnce(new Error("offline"));
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValueOnce({ granted: true } as Notifications.NotificationPermissionsStatus);
  const removal = removePushToken();
  const token = getPushToken();
  await expect(removal).rejects.toThrow("offline");
  await expect(token).resolves.toBe("token");
  const [removed] = jest.mocked(Notifications.unregisterForNotificationsAsync).mock
    .invocationCallOrder;
  const [asked] = jest.mocked(Notifications.getExpoPushTokenAsync).mock.invocationCallOrder;
  expect(asked).toBeGreaterThan(removed!);
});

it("asks for permission, or opens the phone settings when Android no longer asks", async () => {
  const openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue();
  const answer = (canAskAgain: boolean) =>
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      canAskAgain,
    } as Notifications.NotificationPermissionsStatus);
  jest.mocked(Notifications.requestPermissionsAsync).mockClear();

  answer(true);
  answer(true);
  await allowNotifications();
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(openSettings).not.toHaveBeenCalled();

  answer(false);
  await allowNotifications();
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(openSettings).toHaveBeenCalledTimes(1);
});
