import { useRecurringBills } from "./use-recurring-bills";
import { useReminderSync } from "@/features/bills/hooks/use-reminder-sync";
import { planSharedReminders } from "@/features/split/recurring/utils/shared-reminders";

export function useSharedBillReminders() {
  const { data: bills } = useRecurringBills();
  useReminderSync("shared", bills, planSharedReminders);
}
