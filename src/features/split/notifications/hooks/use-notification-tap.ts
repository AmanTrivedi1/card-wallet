import { z } from "zod";
import { useEffect } from "react";
import { router } from "expo-router";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { clearLastNotificationResponse, useLastNotificationResponse } from "expo-notifications";

const tapSchema = z.union([
  z.object({ expenseId: z.uuid() }),
  z.object({ paymentId: z.uuid() }),
  z.object({ kind: z.literal("statement") }),
  z.object({ announcement: z.literal("version") }),
]);

export function useNotificationTap() {
  const isUnlocked = useSplitUser() !== null;
  const response = useLastNotificationResponse();

  useEffect(() => {
    const tap = tapSchema.safeParse(response?.notification.request.content.data);
    if (!isUnlocked || !tap.success) return;

    clearLastNotificationResponse();
    if ("expenseId" in tap.data) {
      router.navigate({ pathname: "/split/expenses/[expenseId]", params: tap.data });
    } else if ("paymentId" in tap.data) {
      router.navigate({ pathname: "/split/settlements/[paymentId]", params: tap.data });
    } else if ("kind" in tap.data) {
      router.navigate("/statements/email");
    } else {
      router.navigate("/profile");
    }
  }, [isUnlocked, response]);
}
