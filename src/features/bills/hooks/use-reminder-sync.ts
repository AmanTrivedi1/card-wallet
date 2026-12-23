import { AppState } from "react-native";
import { useEffect, useState } from "react";
import { useBillDate } from "./use-bill-date";
import type { BillReminder } from "@/features/bills/bill-reminders";
import {
  areNotificationsAllowed,
  ensureNotificationPermission,
  type ReminderKind,
  replaceScheduledNotifications,
} from "@/lib/notifications";

const RETRY_DELAY_MS = 30_000;

export function useRemindersBlocked() {
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    let active = true;
    const check = () =>
      void areNotificationsAllowed()
        .then((allowed) => active && setIsBlocked(!allowed))
        .catch(() => undefined);
    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return isBlocked;
}

export function useReminderSync<T>(
  kind: ReminderKind,
  data: T | undefined,
  plan: (data: T) => BillReminder[],
) {
  const day = useBillDate();

  useEffect(() => {
    if (data === undefined) {
      return;
    }

    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const sync = async () => {
      const reminders = plan(data);
      if (reminders.length > 0 && !(await ensureNotificationPermission())) {
        return;
      }
      if (!active) return;
      await replaceScheduledNotifications(
        kind,
        reminders.map((reminder) => ({
          title: reminder.title,
          body: reminder.body,
          date: reminder.fireAt,
        })),
      );
    };
    void sync().catch(() => {
      if (!active) return;
      retryTimer = setTimeout(() => {
        void sync().catch(() =>
          console.warn("Could not sync bill reminders. The next sync will retry."),
        );
      }, RETRY_DELAY_MS);
    });
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, [kind, data, plan, day]);
}
