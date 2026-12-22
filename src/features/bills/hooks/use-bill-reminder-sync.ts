import { planBillReminders } from "@/features/bills/bill-reminders";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useReminderSync } from "./use-reminder-sync";

export function useBillReminderSync() {
  const { data: cards } = useCards();
  useReminderSync("card", cards, planBillReminders);
}
