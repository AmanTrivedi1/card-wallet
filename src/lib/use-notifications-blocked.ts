import { AppState } from "react-native";
import { useEffect, useState } from "react";
import { areNotificationsAllowed } from "./notifications";

export function useNotificationsBlocked() {
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    let active = true;
    const check = () =>
      void areNotificationsAllowed()
        .then((allowed) => active && setIsBlocked(!allowed))
        .catch(() => undefined);
    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return isBlocked;
}
