import { useReminderSync } from "./use-reminder-sync";
import { useCards } from "@/features/cards/hooks/use-cards";
import { planBillReminders } from "@/features/bills/bill-reminders";

export function useBillReminderSync() {
  const { data: cards } = useCards();
  useReminderSync("card", cards, planBillReminders);
}
