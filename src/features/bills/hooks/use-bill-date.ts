import { AppState } from "react-native";
import { useEffect, useState } from "react";

function localMidnight() {
  return new Date().setHours(0, 0, 0, 0);
}

export function useBillDate() {
  const [day, setDay] = useState(localMidnight);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      const now = new Date();
      setDay(localMidnight());
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refresh, midnight.getTime() - now.getTime());
    };
    refresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      subscription.remove();
      clearTimeout(timer);
    };
  }, []);

  return day;
}
