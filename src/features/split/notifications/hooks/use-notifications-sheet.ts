import { useState } from "react";
import { usePushSettings } from "./use-push-settings";
import { allowNotifications } from "@/lib/notifications";
import { useNotificationsBlocked } from "@/lib/use-notifications-blocked";

export function useNotificationsSheet() {
  const [isOpen, setIsOpen] = useState(false);
  const isBlocked = useNotificationsBlocked();
  const settings = usePushSettings();

  return {
    isOpen,
    isBlocked,
    settings,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    allow: () => void allowNotifications().catch(() => undefined),
  };
}
