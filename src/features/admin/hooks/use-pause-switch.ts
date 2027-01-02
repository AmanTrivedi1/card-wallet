import { toast } from "@/lib/toast";
import { useConfirmedAction } from "./use-confirmed-action";
import { PAUSE_MESSAGES } from "@/features/admin/admin.messages";
import { setAppPaused } from "@/features/admin/services/admin.service";

export function usePauseSwitch() {
  return useConfirmedAction<"paused" | "resumed">({
    first: "paused",
    run: (userId, requestId, action) => setAppPaused(userId, requestId, action === "paused"),
    onDone: (action) => toast.add({ title: PAUSE_MESSAGES[action].done }),
  });
}
