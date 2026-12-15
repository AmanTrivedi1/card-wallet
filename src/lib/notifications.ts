import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  type NotificationRequest,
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
export function configureNotifications(reminderTitle: string): void {
  void enqueue(() => migrateReminders(reminderTitle)).catch(() => {
    console.warn("Could not migrate bill reminders. The next card sync will retry.");
  });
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

  const previous = await getAllScheduledNotificationsAsync();
  scheduledKey = null;
  await swapReminders(previous, notifications);
  scheduledKey = key;
}

// Expo's Android scheduler returns an absolute date as "value" in the native bundle.
function reminderDate({ trigger }: NotificationRequest): Date | null {
  if (!trigger || !("type" in trigger) || trigger.type !== SchedulableTriggerInputTypes.DATE)
    return null;
  const value = "value" in trigger ? trigger.value : trigger.date;
  if (typeof value !== "number" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return date.getTime() > Date.now() ? date : null;
}

// Before unlock, replace only legacy alerts whose original delivery time is known.
async function migrateReminders(title: string) {
  const scheduled = await getAllScheduledNotificationsAsync();
  const legacy: NotificationRequest[] = [];
  const replacements: LocalNotification[] = [];
  for (const request of scheduled) {
    const { content } = request;
    if (!content.data?.cardId && !content.title?.includes("\u2022\u2022")) continue;
    const date = reminderDate(request);
    if (!date) continue;
    legacy.push(request);
    replacements.push({ date, title, body: content.body ?? "" });
  }
  if (legacy.length) await swapReminders(legacy, replacements);
}

async function swapReminders(previous: NotificationRequest[], notifications: LocalNotification[]) {
  const added: string[] = [];
  try {
    if (notifications.length) await ensureReminderChannel();
    for (const item of notifications) {
      const id = await scheduleNotificationAsync({
        content: { title: item.title, body: item.body },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: item.date,
          channelId: REMINDER_CHANNEL.id,
        },
      });
      added.push(id);
    }
  } catch (error) {
    // Roll back just this attempt. The previous schedule is still intact.
    await Promise.allSettled(added.map((id) => cancelScheduledNotificationAsync(id)));
    throw error;
  }
  await Promise.all(previous.map(({ identifier }) => cancelScheduledNotificationAsync(identifier)));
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
