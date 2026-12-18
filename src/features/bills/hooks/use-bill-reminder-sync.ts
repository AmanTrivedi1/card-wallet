import { useEffect } from "react";
import { planBillReminders } from "@/features/bills/bill-reminders";
import { useCards } from "@/features/cards/hooks/use-cards";
import { ensureNotificationPermission, replaceScheduledNotifications } from "@/lib/notifications";
import { useBillDate } from "./use-bill-date";

const RETRY_DELAY_MS = 30_000;

/**
 * Keeps the phone's scheduled bill reminders in step with the saved cards.
 * Replenish the schedule daily and whenever the card list loads or changes.
 */
export function useBillReminderSync() {
  const day = useBillDate();
  const { data: cards } = useCards();

  useEffect(() => {
    if (!cards) {
      return;
    }

    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const sync = async () => {
      const reminders = planBillReminders(cards);
      if (reminders.length > 0 && !(await ensureNotificationPermission())) {
        return;
      }
      if (!active) return;
      await replaceScheduledNotifications(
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
  }, [cards, day]);
}
