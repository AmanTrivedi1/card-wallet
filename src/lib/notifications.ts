import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setNotificationChannelAsync,
  setNotificationHandler,
} from "expo-notifications";
import { Platform } from "react-native";

/** Android notification channel for bill reminders (shown in system settings). */
const REMINDER_CHANNEL = { id: "bill-reminders", name: "Bill reminders" } as const;

export type LocalNotification = {
  title: string;
  body: string;
  date: Date;
};

/** What is scheduled right now, so unchanged lists aren't rescheduled. */
let scheduledKey: string | null = null;

/** Runs schedule changes one at a time, so two syncs can't interleave and duplicate. */
let queue: Promise<void> = Promise.resolve();

function enqueue(task: () => Promise<void>): Promise<void> {
  const run = queue.then(task);
  queue = run.catch(() => undefined);
  return run;
}

/** Call once at startup: show reminders as banners even while the app is open. */
export function configureNotifications(): void {
  // Remove pre-upgrade reminders even if the user has not unlocked the vault yet.
  void enqueue(async () => {
    const scheduled = await getAllScheduledNotificationsAsync();
    const legacy = scheduled.filter(
      ({ content }) => content.data?.cardId || content.title?.includes("\u2022\u2022"),
    );
    await Promise.all(legacy.map(({ identifier }) => cancelScheduledNotificationAsync(identifier)));
  }).catch(() => undefined);
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureReminderChannel(): Promise<void> {
  if (Platform.OS === "android") {
    await setNotificationChannelAsync(REMINDER_CHANNEL.id, {
      name: REMINDER_CHANNEL.name,
      importance: AndroidImportance.HIGH,
    });
  }
}

/**
 * True when notifications are allowed. Asks the user only while Android still
 * lets us ask; never nags after a final "Don't allow".
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  // Android 13+ needs a channel before it shows the permission prompt.
  await ensureReminderChannel();
  const current = await getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (!current.canAskAgain) {
    return false;
  }
  return (await requestPermissionsAsync()).granted;
}

/** Replaces every scheduled notification with `notifications` (no-op if unchanged). */
export function replaceScheduledNotifications(notifications: LocalNotification[]): Promise<void> {
  return enqueue(() => replaceNow(notifications));
}

async function replaceNow(notifications: LocalNotification[]): Promise<void> {
  const key = JSON.stringify(
    notifications.map((item) => [item.date.getTime(), item.title, item.body]),
  );
  if (key === scheduledKey) {
    return;
  }

  await ensureReminderChannel();
  await cancelAllScheduledNotificationsAsync();
  for (const item of notifications) {
    await scheduleNotificationAsync({
      content: { title: item.title, body: item.body },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: item.date,
        channelId: REMINDER_CHANNEL.id,
      },
    });
  }
  scheduledKey = key;
}

/** Shows one notification after a few seconds (development testing only). */
export async function scheduleTestNotification(
  notification: Omit<LocalNotification, "date">,
  afterSeconds = 5,
): Promise<void> {
  await scheduleNotificationAsync({
    content: { title: notification.title, body: notification.body },
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: afterSeconds,
      channelId: REMINDER_CHANNEL.id,
    },
  });
}

/** Cancels every scheduled notification (e.g. on sign-out). */
export function cancelScheduledNotifications(): Promise<void> {
  return enqueue(async () => {
    scheduledKey = null;
    await cancelAllScheduledNotificationsAsync();
  });
}
