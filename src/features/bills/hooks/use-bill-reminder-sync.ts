import { useEffect } from "react";
import { planBillReminders } from "@/features/bills/bill-reminders";
import { useCards } from "@/features/cards/hooks/use-cards";
import { ensureNotificationPermission, replaceScheduledNotifications } from "@/lib/notifications";

/**
 * Keeps the phone's scheduled bill reminders in step with the saved cards.
 * Runs whenever the card list loads or changes (app open, add, edit, remove).
 */
export function useBillReminderSync() {
  const { data: cards } = useCards();

  useEffect(() => {
    if (!cards) {
      return;
    }

    let active = true;
    const reminders = planBillReminders(cards);
    const sync = async () => {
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
      console.warn("Could not sync bill reminders. The next card sync will retry.");
    });
    return () => {
      active = false;
    };
  }, [cards]);
}
