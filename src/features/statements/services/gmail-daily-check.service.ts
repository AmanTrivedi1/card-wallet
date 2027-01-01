import { defineTask } from "expo-task-manager";
import { showStatementNotification } from "@/lib/notifications";
import { readSavedGmailConnection } from "@/lib/gmail-connection";
import { GMAIL_MESSAGES } from "@/features/statements/statements.messages";
import { checkGmail } from "@/features/statements/services/gmail-account.service";
import { BackgroundTaskResult, registerTaskAsync, unregisterTaskAsync } from "expo-background-task";

const DAILY_CHECK = "gmail-daily-check";
const MINUTES_IN_A_DAY = 24 * 60;

defineTask(DAILY_CHECK, async () => {
  try {
    const connection = await readSavedGmailConnection();
    const count = connection ? await checkGmail(connection.userId) : 0;
    if (count > 0) {
      await showStatementNotification(GMAIL_MESSAGES.found(count), GMAIL_MESSAGES.openToAdd);
    }
    return BackgroundTaskResult.Success;
  } catch {
    return BackgroundTaskResult.Failed;
  }
});

export const startDailyCheck = () =>
  registerTaskAsync(DAILY_CHECK, { minimumInterval: MINUTES_IN_A_DAY });

export const stopDailyCheck = () => unregisterTaskAsync(DAILY_CHECK);
