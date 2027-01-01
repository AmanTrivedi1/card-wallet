import { useEffect } from "react";
import { AppState } from "react-native";
import { getPushToken } from "@/lib/notifications";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { registerPushDevice } from "@/features/split/notifications/services/push-devices.service";

export function usePushRegistration() {
  const userId = useSplitUser()?.id;

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();
    let isBusy = false;
    let isRegistered = false;
    const register = async () => {
      if (isBusy || isRegistered) return;
      isBusy = true;
      try {
        const token = await getPushToken();
        if (!token || controller.signal.aborted) return;
        await registerPushDevice(userId, token, controller.signal);
        isRegistered = true;
      } catch {
        // Offline, or a build without Firebase. The next return to the app tries again.
      } finally {
        isBusy = false;
      }
    };

    void register();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void register();
    });
    return () => {
      controller.abort();
      subscription.remove();
    };
  }, [userId]);
}
