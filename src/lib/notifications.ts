import { Linking, Platform } from "react-native";
import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  type NotificationRequest,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setAutoServerRegistrationEnabledAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  unregisterForNotificationsAsync,
} from "expo-notifications";

const REMINDER_CHANNEL = { id: "bill-reminders", name: "Bill reminders" } as const;
const SPLIT_CHANNEL = { id: "split-activity", name: "Split activity" } as const;
const STATEMENT_CHANNEL = { id: "new-statements", name: "New statements" } as const;

export type LocalNotification = {
  title: string;
  body: string;
  date: Date;
};

export type ReminderKind = "card" | "shared";

const scheduledKeys = new Map<ReminderKind, string>();

let permissionRequest: Promise<boolean> | null = null;

function createQueue() {
  let last: Promise<unknown> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = last.then(task);
    last = run.catch(() => undefined);
    return run;
  };
}

const enqueue = createQueue();
const enqueuePush = createQueue();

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

async function ensureChannel({ id, name }: { id: string; name: string }): Promise<void> {
  if (Platform.OS === "android") {
    await setNotificationChannelAsync(id, { name, importance: AndroidImportance.HIGH });
  }
}

export function ensureNotificationPermission(): Promise<boolean> {
  permissionRequest ??= requestPermission().finally(() => {
    permissionRequest = null;
  });
  return permissionRequest;
}

export async function areNotificationsAllowed(): Promise<boolean> {
  return (await getPermissionsAsync()).granted;
}

export async function allowNotifications(): Promise<void> {
  const { granted, canAskAgain } = await getPermissionsAsync();
  if (granted || canAskAgain) await ensureNotificationPermission();
  else await Linking.openSettings();
}

async function requestPermission(): Promise<boolean> {
  await ensureChannel(REMINDER_CHANNEL);
  const current = await getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (!current.canAskAgain) {
    return false;
  }
  return (await requestPermissionsAsync()).granted;
}

export function replaceScheduledNotifications(
  kind: ReminderKind,
  notifications: LocalNotification[],
): Promise<void> {
  return enqueue(() => replaceNow(kind, notifications));
}

async function replaceNow(kind: ReminderKind, notifications: LocalNotification[]): Promise<void> {
  const key = JSON.stringify(
    notifications.map((item) => [item.date.getTime(), item.title, item.body]),
  );
  if (key === scheduledKeys.get(kind)) {
    return;
  }

  const scheduled = await getAllScheduledNotificationsAsync();
  scheduledKeys.delete(kind);
  await swapReminders(
    scheduled.filter((request) => reminderKind(request) === kind),
    kind,
    notifications,
  );
  scheduledKeys.set(kind, key);
}

function reminderKind({ content }: NotificationRequest): ReminderKind {
  return content.data?.kind === "shared" ? "shared" : "card";
}

function reminderDate({ trigger }: NotificationRequest): Date | null {
  if (!trigger || !("type" in trigger) || trigger.type !== SchedulableTriggerInputTypes.DATE)
    return null;
  const value = "value" in trigger ? trigger.value : trigger.date;
  if (typeof value !== "number" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return date.getTime() > Date.now() ? date : null;
}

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
  if (legacy.length) await swapReminders(legacy, "card", replacements);
}

async function swapReminders(
  previous: NotificationRequest[],
  kind: ReminderKind,
  notifications: LocalNotification[],
) {
  const added: string[] = [];
  try {
    if (notifications.length) await ensureChannel(REMINDER_CHANNEL);
    for (const item of notifications) {
      const id = await scheduleNotificationAsync({
        content: { title: item.title, body: item.body, data: { kind } },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: item.date,
          channelId: REMINDER_CHANNEL.id,
        },
      });
      added.push(id);
    }
  } catch (error) {
    await Promise.allSettled(added.map((id) => cancelScheduledNotificationAsync(id)));
    throw error;
  }
  await Promise.all(previous.map(({ identifier }) => cancelScheduledNotificationAsync(identifier)));
}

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

export async function showStatementNotification(title: string, body: string): Promise<void> {
  await ensureChannel(STATEMENT_CHANNEL);
  await scheduleNotificationAsync({
    content: { title, body, data: { kind: "statement" } },
    trigger: { channelId: STATEMENT_CHANNEL.id },
  });
}

export function cancelScheduledNotifications(): Promise<void> {
  return enqueue(async () => {
    scheduledKeys.clear();
    await cancelAllScheduledNotificationsAsync();
  });
}

export function getPushToken(): Promise<string | null> {
  return enqueuePush(async () => {
    if (!(await areNotificationsAllowed())) return null;
    await ensureChannel(SPLIT_CHANNEL);
    return (await getExpoPushTokenAsync()).data;
  });
}

export function removePushToken(): Promise<void> {
  return enqueuePush(async () => {
    await setAutoServerRegistrationEnabledAsync(false);
    await unregisterForNotificationsAsync();
  });
}
