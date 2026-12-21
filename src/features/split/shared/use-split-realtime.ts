import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useSplitUser } from "./use-split-user";

// One action can change both an invitation and the group's activity.
const REFRESH_DELAY_MS = 200;

export function useSplitRealtime() {
  const userId = useSplitUser()?.id;
  const client = useQueryClient();

  useEffect(() => {
    if (!userId) return;

    let closed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      if (closed || timer) return;
      timer = setTimeout(() => {
        timer = undefined;
        void client.invalidateQueries({ queryKey: ["split", userId] });
      }, REFRESH_DELAY_MS);
    };

    const channel = supabase
      .channel(`split:${userId}`, { config: { private: true } })
      .on("broadcast", { event: "changed" }, refresh)
      .subscribe((status) => {
        // Catch changes missed before joining or while disconnected.
        if (status === "SUBSCRIBED") refresh();
      });

    return () => {
      closed = true;
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [client, userId]);
}
