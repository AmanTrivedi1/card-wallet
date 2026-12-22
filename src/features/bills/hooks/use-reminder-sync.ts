import { useEffect } from "react";
import type { BillReminder } from "@/features/bills/bill-reminders";
import {
  ensureNotificationPermission,
  type ReminderKind,
  replaceScheduledNotifications,
} from "@/lib/notifications";
import { useBillDate } from "./use-bill-date";

const RETRY_DELAY_MS = 30_000;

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
