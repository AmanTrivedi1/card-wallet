import * as Notifications from "expo-notifications";
import { configureNotifications, replaceScheduledNotifications } from "@/lib/notifications";

jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(async () => [
    { identifier: "old", content: { data: { cardId: "private" } } },
    { identifier: "masked", content: { title: "Bank \u2022\u2022 1111" } },
    { identifier: "new", content: { title: "Card Wallet" } },
  ]),
  cancelScheduledNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: "date" },
}));

it("removes identifying legacy alerts before the next sync and excludes metadata", async () => {
  configureNotifications();
  const message = { title: "Card Wallet", body: "Bill due tomorrow" };
  await replaceScheduledNotifications([{ ...message, date: new Date() }]);
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(2);
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith("masked");
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith("old");
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
    expect.objectContaining({ content: message }),
  );
});
